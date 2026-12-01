import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import type { Armazenamento } from '../models/armazenamento.model';
import { STATUS_LOTE, type Lote, type StatusLote } from '../models/lote.model';
import { TIPOS_RESIDUO, type Residuo, type TipoResiduo } from '../models/residuo.model';
import {
  LISTA_UNIDADES,
  UNIDADES,
  descreverTotais,
  formatarQuantidade,
  somarTotais,
  type Unidade,
} from '../models/unidade.model';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { arredondar } from '../services/arredondar';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';
import { nomeUnico, quantidadeCompativelComUnidade, textoMinimo } from '../validadores';

type Aba = 'residuos' | 'armazenamentos' | 'lotes';

interface Aviso {
  tipo: 'ok' | 'erro';
  texto: string;
}

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-pagina-gestao',
  styleUrl: './pagina-gestao.css',
  templateUrl: './pagina-gestao.html',
})
export class PaginaGestao {
  private readonly fb = inject(FormBuilder);
  private readonly residuoService = inject(ResiduoService);
  private readonly armazenamentoService = inject(ArmazenamentoService);
  private readonly loteService = inject(LoteService);

  protected readonly tipos = TIPOS_RESIDUO;
  protected readonly statusLote = STATUS_LOTE;
  protected readonly unidades = LISTA_UNIDADES;
  protected readonly infoUnidade = UNIDADES;

  protected readonly residuos = this.residuoService.residuos;
  protected readonly disponiveis = this.residuoService.disponiveis;
  protected readonly armazenamentos = this.armazenamentoService.armazenamentos;
  protected readonly lotes = this.loteService.lotes;

  // ---------- estado da tela ----------
  protected readonly aba = signal<Aba>('residuos');
  protected readonly aviso = signal<Aviso | null>(null);

  protected readonly residuoEditandoId = signal<number | null>(null);
  protected readonly armazenamentoEditandoId = signal<number | null>(null);
  protected readonly loteEditandoId = signal<number | null>(null);

  protected readonly termo = signal('');
  protected readonly filtroTipo = signal('');
  protected readonly filtroSituacao = signal('todos');

  protected readonly selecionados = signal<number[]>([]);

  // ---------- formulários ----------
  protected readonly formResiduo = this.fb.nonNullable.group(
    {
      nome: this.fb.nonNullable.control('', [
        Validators.required,
        textoMinimo(2),
        Validators.maxLength(60),
      ]),
      tipo: this.fb.nonNullable.control<TipoResiduo>(TIPOS_RESIDUO[0], Validators.required),
      quantidade: this.fb.nonNullable.control(0, [
        Validators.required,
        Validators.min(0.01),
        Validators.max(100000),
      ]),
      unidade: this.fb.nonNullable.control<Unidade>('kg', Validators.required),
    },
    { validators: [quantidadeCompativelComUnidade] },
  );

  protected readonly formArmazenamento = this.fb.nonNullable.group({
    nome: this.fb.nonNullable.control('', [
      Validators.required,
      textoMinimo(2),
      Validators.maxLength(60),
      nomeUnico((nome) =>
        this.armazenamentoService.nomeExiste(nome, this.armazenamentoEditandoId()),
      ),
    ]),
    localizacao: this.fb.nonNullable.control('', [
      Validators.required,
      textoMinimo(3),
      Validators.maxLength(100),
    ]),
    capacidadeKg: this.fb.nonNullable.control(0, [
      Validators.required,
      Validators.min(1),
      Validators.max(1000000),
    ]),
  });

  /** local escolhido ao formar um lote novo */
  protected readonly localDoLote = new FormControl<number | null>(null, Validators.required);

  /** edição de um lote existente (local e status) */
  protected readonly formLote = new FormGroup({
    armazenamentoId: new FormControl<number | null>(null, Validators.required),
    status: new FormControl<StatusLote>('Armazenado', { nonNullable: true }),
  });

  // ---------- valores calculados ----------
  protected readonly residuosFiltrados = computed(() => {
    const termo = this.termo().trim().toLowerCase();
    const tipo = this.filtroTipo();
    const situacao = this.filtroSituacao();
    return this.residuos().filter(
      (r) =>
        (!termo || r.nome.toLowerCase().includes(termo)) &&
        (!tipo || r.tipo === tipo) &&
        (situacao === 'todos' ||
          (situacao === 'disponiveis' ? r.loteId === null : r.loteId !== null)),
    );
  });

  protected readonly totalGeral = computed(() => descreverTotais(somarTotais(this.residuos())));

  protected readonly totalSelecionado = computed(() => {
    const ids = this.selecionados();
    return descreverTotais(somarTotais(this.disponiveis().filter((r) => ids.includes(r.id))));
  });

  // ---------- geral ----------
  protected trocarAba(aba: Aba): void {
    this.aba.set(aba);
    this.aviso.set(null);
  }

  private notificar(erro: string | null, sucesso: string): void {
    this.aviso.set(erro ? { tipo: 'erro', texto: erro } : { tipo: 'ok', texto: sucesso });
  }

  // ---------- resíduos ----------
  protected salvarResiduo(): void {
    if (this.formResiduo.invalid) {
      this.formResiduo.markAllAsTouched();
      return;
    }
    const { nome, tipo, quantidade, unidade } = this.formResiduo.getRawValue();
    const dados = { nome: nome.trim(), tipo, quantidade, unidade };
    const id = this.residuoEditandoId();

    const erro =
      id === null ? this.residuoService.adicionar(dados) : this.residuoService.atualizar(id, dados);
    this.notificar(erro, id === null ? 'Resíduo cadastrado.' : 'Resíduo atualizado.');
    if (!erro) this.cancelarEdicaoResiduo();
  }

  protected editarResiduo(r: Residuo): void {
    if (r.loteId !== null) return;
    this.residuoEditandoId.set(r.id);
    this.formResiduo.setValue({
      nome: r.nome,
      tipo: r.tipo,
      quantidade: r.quantidade,
      unidade: r.unidade,
    });
    this.aviso.set(null);
  }

  protected cancelarEdicaoResiduo(): void {
    this.residuoEditandoId.set(null);
    this.formResiduo.reset({ nome: '', tipo: TIPOS_RESIDUO[0], quantidade: 0, unidade: 'kg' });
  }

  protected removerResiduo(r: Residuo): void {
    if (!confirm(`Remover o resíduo "${r.nome}"?`)) return;
    const erro = this.residuoService.remover(r.id);
    this.notificar(erro, 'Resíduo removido.');
    if (!erro) {
      this.selecionados.update((ids) => ids.filter((x) => x !== r.id));
      if (this.residuoEditandoId() === r.id) this.cancelarEdicaoResiduo();
    }
  }

  protected limparFiltros(): void {
    this.termo.set('');
    this.filtroTipo.set('');
    this.filtroSituacao.set('todos');
  }

  // ---------- armazenamentos ----------
  protected salvarArmazenamento(): void {
    if (this.formArmazenamento.invalid) {
      this.formArmazenamento.markAllAsTouched();
      return;
    }
    const { nome, localizacao, capacidadeKg } = this.formArmazenamento.getRawValue();
    const dados = { nome: nome.trim(), localizacao: localizacao.trim(), capacidadeKg };
    const id = this.armazenamentoEditandoId();

    if (id !== null) {
      const ocupado = this.loteService.ocupacaoKg(id);
      if (capacidadeKg < ocupado) {
        this.notificar(
          `A capacidade não pode ser menor que a ocupação atual (${ocupado} kg).`,
          '',
        );
        return;
      }
    }

    const erro =
      id === null
        ? this.armazenamentoService.adicionar(dados)
        : this.armazenamentoService.atualizar(id, dados);
    this.notificar(erro, id === null ? 'Local cadastrado.' : 'Local atualizado.');
    if (!erro) this.cancelarEdicaoArmazenamento();
  }

  protected editarArmazenamento(a: Armazenamento): void {
    this.armazenamentoEditandoId.set(a.id); // antes do setValue, para a validação de nome único
    this.formArmazenamento.setValue({
      nome: a.nome,
      localizacao: a.localizacao,
      capacidadeKg: a.capacidadeKg,
    });
    this.aviso.set(null);
  }

  protected cancelarEdicaoArmazenamento(): void {
    this.armazenamentoEditandoId.set(null);
    this.formArmazenamento.reset({ nome: '', localizacao: '', capacidadeKg: 0 });
  }

  protected removerArmazenamento(a: Armazenamento): void {
    if (this.loteService.emUso(a.id)) {
      this.notificar('Este local possui lotes vinculados e não pode ser removido.', '');
      return;
    }
    if (!confirm(`Remover o local "${a.nome}"?`)) return;
    this.armazenamentoService.remover(a.id);
    if (this.armazenamentoEditandoId() === a.id) this.cancelarEdicaoArmazenamento();
    this.notificar(null, 'Local removido.');
  }

  protected ocupacao(id: number): number {
    return this.loteService.ocupacaoKg(id);
  }

  protected livre(a: Armazenamento): number {
    return arredondar(a.capacidadeKg - this.ocupacao(a.id));
  }

  protected percentual(a: Armazenamento): number {
    return Math.min(100, Math.round((this.ocupacao(a.id) / a.capacidadeKg) * 100));
  }

  protected nomeArmazenamento(id: number): string {
    return this.armazenamentos().find((a) => a.id === id)?.nome ?? '—';
  }

  // ---------- lotes ----------
  protected alternar(id: number): void {
    this.selecionados.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  }

  protected formarLote(): void {
    const erro = this.loteService.criar(this.selecionados(), this.localDoLote.value);
    this.notificar(erro, 'Lote formado com sucesso.');
    if (!erro) {
      this.selecionados.set([]);
      this.localDoLote.reset();
    }
  }

  protected editarLote(l: Lote): void {
    this.loteEditandoId.set(l.id);
    this.formLote.setValue({ armazenamentoId: l.armazenamentoId, status: l.status });
    this.aviso.set(null);
  }

  protected cancelarEdicaoLote(): void {
    this.loteEditandoId.set(null);
  }

  protected salvarLote(id: number): void {
    const { armazenamentoId, status } = this.formLote.getRawValue();
    if (armazenamentoId === null) return;
    const erro = this.loteService.atualizar(id, { armazenamentoId, status });
    this.notificar(erro, 'Lote atualizado.');
    if (!erro) this.cancelarEdicaoLote();
  }

  protected desfazerLote(l: Lote): void {
    if (!confirm(`Desfazer o ${l.codigo}? Os resíduos voltam a ficar disponíveis.`)) return;
    const erro = this.loteService.excluir(l.id);
    this.notificar(erro, 'Lote desfeito.');
  }

  protected quantidadeTexto(r: Residuo): string {
    return formatarQuantidade(r.quantidade, r.unidade);
  }

  protected totaisDoLote(l: Lote): string {
    return descreverTotais({
      massaKg: l.pesoTotalKg,
      volumeL: l.volumeTotalL,
      unidades: l.unidadesTotal,
    });
  }

  protected itensDoLote(id: number): string {
    return this.residuos()
      .filter((r) => r.loteId === id)
      .map((r) => r.nome)
      .join(', ');
  }

  protected codigoDoLote(id: number | null): string {
    return this.lotes().find((l) => l.id === id)?.codigo ?? '';
  }
}
