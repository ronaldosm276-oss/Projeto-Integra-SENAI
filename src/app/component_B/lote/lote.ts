import { DatePipe } from '@angular/common';
import { Component, computed, inject, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import type { Armazenamento } from '../models/armazenamento.model';
import { STATUS_LOTE, type Lote as LoteModel, type StatusLote } from '../models/lote.model';
import type { Residuo } from '../models/residuo.model';
import { descreverTotais, formatarQuantidade, somarTotais } from '../models/unidade.model';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { AvisoService } from '../services/aviso.service';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';

/**
 * ABA LOTES
 * Formar lotes com os resíduos disponíveis, escolher o local, e controlar
 * os lotes já formados (editar local/status ou desfazer).
 */
@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-lote',
  styleUrl: './lote.css',
  templateUrl: './lote.html',
})
export class Lote {
  // ===== Dependências =====
  private readonly residuoService = inject(ResiduoService);
  private readonly armazenamentoService = inject(ArmazenamentoService);
  private readonly loteService = inject(LoteService);
  private readonly avisoService = inject(AvisoService);

  /** Pede à página para trocar de aba (usado no botão "Ir para Armazenamentos"). */
  readonly irParaAba = output<'residuos' | 'armazenamentos'>();

  // ===== dados para o template =====
  protected readonly statusLote = STATUS_LOTE;
  protected readonly residuos = this.residuoService.residuos;
  protected readonly disponiveis = this.residuoService.disponiveis;
  protected readonly armazenamentos = this.armazenamentoService.armazenamentos;
  protected readonly lotes = this.loteService.lotes;

  // ===== estado da tela =====
  protected readonly selecionados = signal<number[]>([]);
  protected readonly loteEditandoId = signal<number | null>(null);

  // ===== formulários =====
  /** local escolhido ao formar um lote novo */
  protected readonly localDoLote = new FormControl<number | null>(null, Validators.required);

  /** edição de um lote existente (local e status) */
  protected readonly formLote = new FormGroup({
    armazenamentoId: new FormControl<number | null>(null, Validators.required),
    status: new FormControl<StatusLote>('Armazenado', { nonNullable: true }),
  });

  // ===== valores calculados =====
  protected readonly totalSelecionado = computed(() => {
    const ids = this.selecionados();
    return descreverTotais(somarTotais(this.disponiveis().filter((r) => ids.includes(r.id))));
  });

  // ===== formar lote =====
  protected alternar(id: number): void {
    this.selecionados.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
    this.sugerirLocal();
  }

  /** Se todos os resíduos marcados escolheram o mesmo local, sugere esse local para o lote. */
  private sugerirLocal(): void {
    if (this.localDoLote.value !== null) return;
    const ids = this.selecionados();
    const locais = new Set(
      this.disponiveis()
        .filter((r) => ids.includes(r.id))
        .map((r) => r.armazenamentoId),
    );
    const [unico] = locais;
    if (locais.size === 1 && unico !== null && unico !== undefined) {
      this.localDoLote.setValue(unico);
    }
  }

  protected formarLote(): void {
    const erro = this.loteService.criar(this.selecionados(), this.localDoLote.value);
    this.avisoService.mostrar(erro, 'Lote formado com sucesso.');
    if (!erro) {
      this.selecionados.set([]);
      this.localDoLote.reset();
    }
  }

  // ===== controlar lotes existentes =====
  protected editarLote(l: LoteModel): void {
    this.loteEditandoId.set(l.id);
    this.formLote.setValue({ armazenamentoId: l.armazenamentoId, status: l.status });
    this.avisoService.limpar();
  }

  protected cancelarEdicaoLote(): void {
    this.loteEditandoId.set(null);
  }

  protected salvarLote(id: number): void {
    const { armazenamentoId, status } = this.formLote.getRawValue();
    if (armazenamentoId === null) return;
    const erro = this.loteService.atualizar(id, { armazenamentoId, status });
    this.avisoService.mostrar(erro, 'Lote atualizado.');
    if (!erro) this.cancelarEdicaoLote();
  }

  protected desfazerLote(l: LoteModel): void {
    if (!confirm(`Desfazer o ${l.codigo}? Os resíduos voltam a ficar disponíveis.`)) return;
    const erro = this.loteService.excluir(l.id);
    this.avisoService.mostrar(erro, 'Lote desfeito.');
  }

  // ===== textos exibidos =====
  protected quantidadeTexto(r: Residuo): string {
    return formatarQuantidade(r.quantidade, r.unidade);
  }

  protected livre(a: Armazenamento): number {
    return this.loteService.livreKg(a);
  }

  protected nomeArmazenamento(id: number): string {
    return this.armazenamentoService.nomeDe(id);
  }

  protected totaisDoLote(l: LoteModel): string {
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
}
