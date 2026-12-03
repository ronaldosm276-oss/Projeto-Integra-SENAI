import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import { TIPOS_RESIDUO, type Residuo, type TipoResiduo } from '../models/residuo.model';
import {
  LISTA_UNIDADES,
  UNIDADES,
  formatarQuantidade,
  type Unidade,
} from '../models/unidade.model';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { AvisoService } from '../services/aviso.service';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';
import { quantidadeCompativelComUnidade, textoMinimo } from '../validadores';

/**
 * ABA RESÍDUOS
 * Cadastrar, editar, consultar (busca e filtros) e remover resíduos.
 */
@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-residuos',
  styleUrl: './residuos.css',
  templateUrl: './residuos.html',
})
export class Residuos {
  // ===== BLOCO 1: dependências =====
  private readonly fb = inject(FormBuilder);
  private readonly residuoService = inject(ResiduoService);
  private readonly armazenamentoService = inject(ArmazenamentoService);
  private readonly loteService = inject(LoteService);
  private readonly avisoService = inject(AvisoService);

  // ===== BLOCO 2: dados para o template =====
  protected readonly tipos = TIPOS_RESIDUO;
  protected readonly unidades = LISTA_UNIDADES;
  protected readonly infoUnidade = UNIDADES;
  protected readonly residuos = this.residuoService.residuos;
  protected readonly armazenamentos = this.armazenamentoService.armazenamentos;
  protected readonly lotes = this.loteService.lotes;

  // ===== BLOCO 3: estado da tela =====
  protected readonly residuoEditandoId = signal<number | null>(null);
  protected readonly termo = signal('');
  protected readonly filtroTipo = signal('');
  protected readonly filtroSituacao = signal('todos');

  // ===== BLOCO 4: formulário de cadastro/edição =====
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
      armazenamentoId: new FormControl<number | null>(null),
    },
    { validators: [quantidadeCompativelComUnidade] },
  );

  // ===== BLOCO 5: consulta (lista filtrada) =====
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

  protected limparFiltros(): void {
    this.termo.set('');
    this.filtroTipo.set('');
    this.filtroSituacao.set('todos');
  }

  // ===== BLOCO 6: ações (cadastrar, editar, remover) =====
  protected salvarResiduo(): void {
    if (this.formResiduo.invalid) {
      this.formResiduo.markAllAsTouched();
      return;
    }
    const { nome, tipo, quantidade, unidade, armazenamentoId } = this.formResiduo.getRawValue();
    const dados = { nome: nome.trim(), tipo, quantidade, unidade, armazenamentoId };
    const id = this.residuoEditandoId();

    const erro =
      id === null ? this.residuoService.adicionar(dados) : this.residuoService.atualizar(id, dados);
    this.avisoService.mostrar(erro, id === null ? 'Resíduo cadastrado.' : 'Resíduo atualizado.');
    if (!erro) this.cancelarEdicao();
  }

  protected editarResiduo(r: Residuo): void {
    if (r.loteId !== null) return;
    this.residuoEditandoId.set(r.id);
    this.formResiduo.setValue({
      nome: r.nome,
      tipo: r.tipo,
      quantidade: r.quantidade,
      unidade: r.unidade,
      armazenamentoId: r.armazenamentoId,
    });
    this.avisoService.limpar();
  }

  protected cancelarEdicao(): void {
    this.residuoEditandoId.set(null);
    this.formResiduo.reset({
      nome: '',
      tipo: TIPOS_RESIDUO[0],
      quantidade: 0,
      unidade: 'kg',
      armazenamentoId: null,
    });
  }

  protected removerResiduo(r: Residuo): void {
    if (!confirm(`Remover o resíduo "${r.nome}"?`)) return;
    const erro = this.residuoService.remover(r.id);
    this.avisoService.mostrar(erro, 'Resíduo removido.');
    if (!erro && this.residuoEditandoId() === r.id) this.cancelarEdicao();
  }

  // ===== BLOCO 7: textos exibidos na tabela =====
  protected quantidadeTexto(r: Residuo): string {
    return formatarQuantidade(r.quantidade, r.unidade);
  }

  protected codigoDoLote(id: number | null): string {
    return this.lotes().find((l) => l.id === id)?.codigo ?? '';
  }

  /** Resíduo em lote mostra o local do lote; senão, o local que ele escolheu. */
  protected localDoResiduo(r: Residuo): string {
    if (r.loteId !== null) {
      const lote = this.lotes().find((l) => l.id === r.loteId);
      return lote ? this.armazenamentoService.nomeDe(lote.armazenamentoId) : '—';
    }
    return r.armazenamentoId !== null ? this.armazenamentoService.nomeDe(r.armazenamentoId) : '—';
  }
}
