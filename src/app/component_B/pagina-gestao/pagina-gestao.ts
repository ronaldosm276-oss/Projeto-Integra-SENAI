import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import type { Lote } from '../models/lote.model';
import { TIPOS_RESIDUO, type TipoResiduo } from '../models/residuo.model';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-pagina-gestao',
  styleUrl: './pagina-gestao.css',
  templateUrl: './pagina-gestao.html',
})
export class PaginaGestao {
  private readonly fb = inject(FormBuilder);
  private readonly residuoService = inject(ResiduoService);
  private readonly loteService = inject(LoteService);

  protected readonly tipos = TIPOS_RESIDUO;
  protected readonly residuos = this.residuoService.residuos;
  protected readonly disponiveis = this.residuoService.disponiveis;
  protected readonly lotes = this.loteService.lotes;

  protected readonly form = this.fb.nonNullable.group({
    nome: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(2)]),
    tipo: this.fb.nonNullable.control<TipoResiduo>(TIPOS_RESIDUO[0], Validators.required),
    quantidadeKg: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0.01)]),
  });

  /** ids dos resíduos marcados para formar o próximo lote */
  protected readonly selecionados = signal<number[]>([]);

  protected readonly pesoSelecionado = computed(() => {
    const ids = this.selecionados();
    const soma = this.disponiveis()
      .filter((r) => ids.includes(r.id))
      .reduce((total, r) => total + r.quantidadeKg, 0);
    return Math.round(soma * 100) / 100;
  });

  protected readonly pesoTotal = computed(() => {
    const soma = this.residuos().reduce((total, r) => total + r.quantidadeKg, 0);
    return Math.round(soma * 100) / 100;
  });

  protected cadastrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nome, tipo, quantidadeKg } = this.form.getRawValue();
    this.residuoService.adicionar({ nome: nome.trim(), tipo, quantidadeKg });
    this.form.reset({ nome: '', tipo, quantidadeKg: 0 });
  }

  protected alternar(id: number): void {
    this.selecionados.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  }

  protected formarLote(): void {
    if (this.loteService.criar(this.selecionados())) {
      this.selecionados.set([]);
    }
  }

  protected remover(id: number): void {
    this.residuoService.remover(id);
    this.selecionados.update((ids) => ids.filter((x) => x !== id));
  }

  protected desfazerLote(lote: Lote): void {
    this.loteService.excluir(lote.id);
  }

  protected codigoDoLote(id: number | null): string {
    return this.lotes().find((l) => l.id === id)?.codigo ?? '';
  }

  protected itensDoLote(id: number): string {
    return this.residuos()
      .filter((r) => r.loteId === id)
      .map((r) => r.nome)
      .join(', ');
  }
}
