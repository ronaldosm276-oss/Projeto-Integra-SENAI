import { Service, computed, inject, signal } from '@angular/core';

import type { NovoResiduo, Residuo } from '../models/residuo.model';
import { UNIDADES, type Unidade } from '../models/unidade.model';
import { ArmazenamentoService } from './armazenamento.service';
import { arredondar } from './arredondar';

const CHAVE = 'gestao-residuos:v2:residuos';

/** Formato antigo: só existia quantidadeKg e, depois, as unidades g, mL e un. */
type ResiduoSalvo = Omit<Residuo, 'quantidade' | 'unidade'> & {
  quantidade?: number;
  unidade?: string;
  quantidadeKg?: number;
};

/** Unidades que deixaram de existir e como viram as atuais. */
const CONVERSAO_ANTIGA: Record<string, { unidade: Unidade; fator: number }> = {
  g: { unidade: 'kg', fator: 0.001 },
  mL: { unidade: 'L', fator: 0.001 },
  un: { unidade: 'unidade', fator: 1 },
};

/**
 * Os métodos que podem falhar devolvem uma mensagem de erro (string)
 * ou null quando deu tudo certo.
 */
@Service()
export class ResiduoService {
  private readonly armazenamentoService = inject(ArmazenamentoService);

  readonly residuos = signal<Residuo[]>(this.carregar());

  readonly disponiveis = computed(() => this.residuos().filter((r) => r.loteId === null));

  adicionar(dados: NovoResiduo): string | null {
    const erro = this.validar(dados);
    if (erro) return erro;

    const lista = this.residuos();
    const novo: Residuo = {
      id: lista.reduce((max, r) => Math.max(max, r.id), 0) + 1,
      ...dados,
      dataCadastro: new Date().toISOString(),
      loteId: null,
    };
    this.persistir([...lista, novo]);
    return null;
  }

  /** Só altera resíduos que ainda não estão em um lote. */
  atualizar(id: number, dados: NovoResiduo): string | null {
    const alvo = this.residuos().find((r) => r.id === id);
    if (!alvo) return 'Resíduo não encontrado.';
    if (alvo.loteId !== null) {
      return 'Este resíduo já está em um lote e não pode ser alterado. Desfaça o lote primeiro.';
    }
    const erro = this.validar(dados);
    if (erro) return erro;

    this.persistir(this.residuos().map((r) => (r.id === id ? { ...r, ...dados } : r)));
    return null;
  }

  /** Só remove resíduos que ainda não estão em um lote. */
  remover(id: number): string | null {
    const alvo = this.residuos().find((r) => r.id === id);
    if (!alvo) return 'Resíduo não encontrado.';
    if (alvo.loteId !== null) {
      return 'Este resíduo está em um lote e não pode ser removido.';
    }
    this.persistir(this.residuos().filter((r) => r.id !== id));
    return null;
  }

  /** Verdadeiro se algum resíduo (ainda sem lote) escolheu este local. */
  emUso(armazenamentoId: number): boolean {
    return this.residuos().some((r) => r.armazenamentoId === armazenamentoId);
  }

  vincularAoLote(ids: number[], loteId: number): void {
    this.persistir(this.residuos().map((r) => (ids.includes(r.id) ? { ...r, loteId } : r)));
  }

  liberarDoLote(loteId: number): void {
    this.persistir(
      this.residuos().map((r) => (r.loteId === loteId ? { ...r, loteId: null } : r)),
    );
  }

  private validar(dados: NovoResiduo): string | null {
    const nome = dados.nome.trim();
    if (nome.length < 2 || nome.length > 60) return 'O nome deve ter entre 2 e 60 caracteres.';
    if (!UNIDADES[dados.unidade]) return 'Unidade de medida inválida.';
    if (
      dados.armazenamentoId !== null &&
      !this.armazenamentoService.armazenamentos().some((a) => a.id === dados.armazenamentoId)
    ) {
      return 'Local de armazenamento não encontrado.';
    }
    if (!(dados.quantidade > 0) || dados.quantidade > 100000) {
      return 'A quantidade deve estar entre 0,01 e 100000.';
    }
    if (UNIDADES[dados.unidade].grandeza === 'unidade' && !Number.isInteger(dados.quantidade)) {
      return 'Para unidade, informe um número inteiro.';
    }
    return null;
  }

  private persistir(lista: Residuo[]): void {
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
      if (!bruto) return [];
      return (JSON.parse(bruto) as ResiduoSalvo[]).map(({ quantidadeKg, ...r }) => {
        const unidadeSalva = r.unidade ?? 'kg';
        const quantidade = r.quantidade ?? quantidadeKg ?? 0;
        const antiga = CONVERSAO_ANTIGA[unidadeSalva];
        return {
          ...r,
          armazenamentoId: r.armazenamentoId ?? null,
          quantidade: antiga ? arredondar(quantidade * antiga.fator) : quantidade,
          unidade: antiga ? antiga.unidade : (unidadeSalva as Unidade),
        };
      });
    } catch {
      return [];
    }
  }
}
