import { Service, inject, signal } from '@angular/core';

import type { Lote } from '../models/lote.model';
import { ResiduoService } from './residuo.service';

const CHAVE = 'gestao-residuos:lotes';

@Service()
export class LoteService {
  private readonly residuoService = inject(ResiduoService);

  readonly lotes = signal<Lote[]>(this.carregar());

  /** Forma um lote com os resíduos disponíveis indicados. Retorna null se não houver nenhum. */
  criar(residuoIds: number[]): Lote | null {
    const escolhidos = this.residuoService
      .disponiveis()
      .filter((r) => residuoIds.includes(r.id));
    if (escolhidos.length === 0) return null;

    const id = this.lotes().reduce((max, l) => Math.max(max, l.id), 0) + 1;
    const peso = escolhidos.reduce((soma, r) => soma + r.quantidadeKg, 0);

    const lote: Lote = {
      id,
      codigo: `LOTE-${String(id).padStart(3, '0')}`,
      pesoTotalKg: Math.round(peso * 100) / 100,
      dataCriacao: new Date().toISOString(),
    };

    this.salvar([...this.lotes(), lote]);
    this.residuoService.vincularAoLote(
      escolhidos.map((r) => r.id),
      id,
    );
    return lote;
  }

  /** Desfaz o lote e devolve os resíduos para a lista de disponíveis. */
  excluir(id: number): void {
    this.residuoService.liberarDoLote(id);
    this.salvar(this.lotes().filter((l) => l.id !== id));
  }

  private salvar(lista: Lote[]): void {
    this.lotes.set(lista);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch {
      // sem armazenamento disponível: segue só em memória
    }
  }

  private carregar(): Lote[] {
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? (JSON.parse(bruto) as Lote[]) : [];
    } catch {
      return [];
    }
  }
}
