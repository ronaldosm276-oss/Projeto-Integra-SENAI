import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { NovoLote, STATUS_REAPROVEITAMENTO, StatusReaproveitamento, type Lote as LoteModel } from '../models/lote.model';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';

@Component({ selector: 'app-lote', imports: [ReactiveFormsModule, DatePipe, DecimalPipe], templateUrl: './lote.html', styleUrl: './lote.css' })
export class Lote {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LoteService);
  private readonly residuoService = inject(ResiduoService);
  private readonly editing = signal<number | null>(null);
  protected readonly editandoId = this.editing;
  protected readonly lotes = this.service.lotes;
  protected readonly estados = STATUS_REAPROVEITAMENTO;
  protected readonly residuos = computed(() => this.residuoService.residuos().filter((item) => item.ativo));
  protected readonly aviso = signal('');
  protected readonly form = this.fb.group({
    idResiduo: new FormControl<number | null>(null, Validators.required),
    quantidadeInicial: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0.01), Validators.max(99999999.99)]),
    dataGeracao: this.fb.nonNullable.control(new Date().toISOString().slice(0, 10), Validators.required),
    statusReaproveitamento: this.fb.nonNullable.control<StatusReaproveitamento>('PENDENTE', Validators.required),
  });

  protected salvar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { idResiduo, ...other } = this.form.getRawValue();
    if (idResiduo === null) return;
    const dados: NovoLote = { idResiduo, ...other };
    const erro = this.editandoId() === null ? this.service.criar(dados) : this.service.atualizar(this.editandoId()!, dados);
    this.aviso.set(erro ?? 'Lote salvo.');
    if (!erro) this.cancelar(false);
  }

  protected editar(lote: LoteModel): void {
    this.editing.set(lote.idLote);
    this.form.setValue({ idResiduo: lote.idResiduo, quantidadeInicial: lote.quantidadeInicial, dataGeracao: lote.dataGeracao, statusReaproveitamento: lote.statusReaproveitamento });
  }

  protected remover(lote: LoteModel): void {
    if (!window.confirm(`Remover o lote ${lote.idLote}?`)) return;
    this.aviso.set(this.service.remover(lote.idLote) ?? 'Lote removido.');
  }

  protected residuoDoLote(lote: LoteModel) { return this.service.residuoDoLote(lote); }
  protected saldoDoLote(lote: LoteModel): number { return this.service.saldo(lote); }
  protected unidadeDoLote(lote: LoteModel): string { return this.residuoDoLote(lote)?.unidadeMedida ?? ''; }
  protected nomeDoLote(lote: LoteModel): string { return this.residuoDoLote(lote)?.nome ?? 'Resíduo indisponível'; }

  protected cancelar(limparAviso = true): void {
    this.editing.set(null);
    this.form.reset({ idResiduo: null, quantidadeInicial: 0, dataGeracao: new Date().toISOString().slice(0, 10), statusReaproveitamento: 'PENDENTE' });
    if (limparAviso) this.aviso.set('');
  }
}
