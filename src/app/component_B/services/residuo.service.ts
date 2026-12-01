import { Service, computed, signal } from '@angular/core';

import type { NovoResiduo, Residuo } from '../models/residuo.model';

const CHAVE = 'gestao-residuos:residuos';

@Service()
export class ResiduoService {
  readonly residuos = signal<Residuo[]>(this.carregar());

  readonly disponiveis = computed(() => this.residuos().filter((r) => r.loteId === null));

  adicionar(dados: NovoResiduo): Residuo {
    const lista = this.residuos();
    const novo: Residuo = {
      id: lista.reduce((max, r) => Math.max(max, r.id), 0) + 1,
      ...dados,
      dataCadastro: new Date().toISOString(),
      loteId: null,
    };
    this.atualizar([...lista, novo]);
    return novo;
  }

  /** Só remove resíduos que ainda não estão em um lote. */
  remover(id: number): void {
    const alvo = this.residuos().find((r) => r.id === id);
    if (!alvo || alvo.loteId !== null) return;
    this.atualizar(this.residuos().filter((r) => r.id !== id));
  }

  vincularAoLote(ids: number[], loteId: number): void {
    this.atualizar(this.residuos().map((r) => (ids.includes(r.id) ? { ...r, loteId } : r)));
  }

  liberarDoLote(loteId: number): void {
    this.atualizar(this.residuos().map((r) => (r.loteId === loteId ? { ...r, loteId: null } : r)));
  }

  private atualizar(lista: Residuo[]): void {
    this.residuos.set(lista);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch {
      // sem armazenamento disponível: segue só em memória
    }
  }

  private carregar(): Residuo[] {
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? (JSON.parse(bruto) as Residuo[]) : [];
    } catch {
      return [];
    }
  }
}
