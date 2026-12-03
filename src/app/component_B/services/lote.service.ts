import { Service, inject, signal } from '@angular/core';

import type { Armazenamento } from '../models/armazenamento.model';
import type { Lote, StatusLote } from '../models/lote.model';
import { somarTotais } from '../models/unidade.model';
import { ArmazenamentoService } from './armazenamento.service';
import { arredondar } from './arredondar';
import { ResiduoService } from './residuo.service';

const CHAVE = 'gestao-residuos:v2:lotes';

/** Métodos que podem falhar devolvem uma mensagem de erro ou null (sucesso). */
@Service()
export class LoteService {
  private readonly residuoService = inject(ResiduoService);
  private readonly armazenamentoService = inject(ArmazenamentoService);

  readonly lotes = signal<Lote[]>(this.carregar());

  /** Massa que ocupa o local. Só lotes "Armazenado" ocupam espaço, e só a massa conta. */
  ocupacaoKg(armazenamentoId: number, ignorarLoteId: number | null = null): number {
    return arredondar(
      this.lotes()
        .filter(
          (l) =>
            l.armazenamentoId === armazenamentoId &&
            l.status === 'Armazenado' &&
            l.id !== ignorarLoteId,
        )
        .reduce((soma, l) => soma + l.pesoTotalKg, 0),
    );
  }

  /** Quantos kg ainda cabem no local. */
  livreKg(local: Armazenamento): number {
    return arredondar(local.capacidadeKg - this.ocupacaoKg(local.id));
  }

  /** Verdadeiro se algum lote (de qualquer status) aponta para o local. */
  emUso(armazenamentoId: number): boolean {
    return this.lotes().some((l) => l.armazenamentoId === armazenamentoId);
  }

  criar(residuoIds: number[], armazenamentoId: number | null): string | null {
    const escolhidos = this.residuoService
      .disponiveis()
      .filter((r) => residuoIds.includes(r.id));
    if (escolhidos.length === 0) return 'Selecione ao menos um resíduo disponível.';
    if (armazenamentoId === null) return 'Escolha o local de armazenamento do lote.';

    const local = this.armazenamentoService.armazenamentos().find((a) => a.id === armazenamentoId);
    if (!local) return 'Local de armazenamento não encontrado.';

    const totais = somarTotais(escolhidos);
    const erroCapacidade = this.verificarCapacidade(
      local.id,
      local.nome,
      local.capacidadeKg,
      totais.massaKg,
      null,
    );
    if (erroCapacidade) return erroCapacidade;

    const id = this.lotes().reduce((max, l) => Math.max(max, l.id), 0) + 1;
    const lote: Lote = {
      id,
      codigo: `LOTE-${String(id).padStart(3, '0')}`,
      armazenamentoId: local.id,
      status: 'Armazenado',
      pesoTotalKg: totais.massaKg,
      volumeTotalL: totais.volumeL,
      unidadesTotal: totais.unidades,
      dataCriacao: new Date().toISOString(),
    };

    this.salvar([...this.lotes(), lote]);
    this.residuoService.vincularAoLote(
      escolhidos.map((r) => r.id),
      id,
    );
    return null;
  }

  /** Troca o local e/ou o status do lote, respeitando a capacidade do local. */
  atualizar(id: number, dados: { armazenamentoId: number; status: StatusLote }): string | null {
    const lote = this.lotes().find((l) => l.id === id);
    if (!lote) return 'Lote não encontrado.';

    const local = this.armazenamentoService
      .armazenamentos()
      .find((a) => a.id === dados.armazenamentoId);
    if (!local) return 'Local de armazenamento não encontrado.';

    if (dados.status === 'Armazenado') {
      const erro = this.verificarCapacidade(
        local.id,
        local.nome,
        local.capacidadeKg,
        lote.pesoTotalKg,
        id,
      );
      if (erro) return erro;
    }

    this.salvar(this.lotes().map((l) => (l.id === id ? { ...l, ...dados } : l)));
    return null;
  }

  /** Desfaz o lote e devolve os resíduos para a lista de disponíveis. */
  excluir(id: number): string | null {
    const lote = this.lotes().find((l) => l.id === id);
    if (!lote) return 'Lote não encontrado.';
    if (lote.status !== 'Armazenado') {
      return 'Só é possível desfazer lotes que ainda estão armazenados.';
    }
    this.residuoService.liberarDoLote(id);
    this.salvar(this.lotes().filter((l) => l.id !== id));
    return null;
  }

  private verificarCapacidade(
    armazenamentoId: number,
    nome: string,
    capacidadeKg: number,
    massaKg: number,
    ignorarLoteId: number | null,
  ): string | null {
    const livre = arredondar(capacidadeKg - this.ocupacaoKg(armazenamentoId, ignorarLoteId));
    if (massaKg > livre) {
      return `Capacidade excedida: o lote tem ${massaKg} kg e "${nome}" tem ${livre} kg livres.`;
    }
    return null;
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
      if (!bruto) return [];
      // lotes salvos antes das unidades não tinham volume nem contagem
      return (JSON.parse(bruto) as Partial<Lote>[]).map(
        (l) => ({ volumeTotalL: 0, unidadesTotal: 0, ...l }) as Lote,
      );
    } catch {
      return [];
    }
  }
}
