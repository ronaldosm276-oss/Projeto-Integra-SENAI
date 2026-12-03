import { Service, signal } from '@angular/core';

import type { Armazenamento, NovoArmazenamento } from '../models/armazenamento.model';

const CHAVE = 'gestao-residuos:v2:armazenamentos';

/** Métodos que podem falhar devolvem uma mensagem de erro ou null (sucesso). */
@Service()
export class ArmazenamentoService {
  readonly armazenamentos = signal<Armazenamento[]>(this.carregar());

  /** Nome do local pelo id ("—" se não existir). */
  nomeDe(id: number): string {
    return this.armazenamentos().find((a) => a.id === id)?.nome ?? '—';
  }

  nomeExiste(nome: string, ignorarId: number | null = null): boolean {
    const alvo = nome.trim().toLowerCase();
    return this.armazenamentos().some(
      (a) => a.id !== ignorarId && a.nome.trim().toLowerCase() === alvo,
    );
  }

  adicionar(dados: NovoArmazenamento): string | null {
    const erro = this.validar(dados, null);
    if (erro) return erro;

    const lista = this.armazenamentos();
    const novo: Armazenamento = {
      id: lista.reduce((max, a) => Math.max(max, a.id), 0) + 1,
      ...dados,
    };
    this.persistir([...lista, novo]);
    return null;
  }

  atualizar(id: number, dados: NovoArmazenamento): string | null {
    if (!this.armazenamentos().some((a) => a.id === id)) return 'Local não encontrado.';
    const erro = this.validar(dados, id);
    if (erro) return erro;

    this.persistir(this.armazenamentos().map((a) => (a.id === id ? { ...a, ...dados } : a)));
    return null;
  }

  remover(id: number): void {
    this.persistir(this.armazenamentos().filter((a) => a.id !== id));
  }

  private validar(dados: NovoArmazenamento, ignorarId: number | null): string | null {
    if (dados.nome.trim().length < 2) return 'O nome deve ter ao menos 2 caracteres.';
    if (dados.localizacao.trim().length < 3) return 'Informe a localização (ao menos 3 caracteres).';
    if (!(dados.capacidadeKg >= 1) || dados.capacidadeKg > 1000000) {
      return 'A capacidade deve estar entre 1 e 1000000 kg.';
    }
    if (this.nomeExiste(dados.nome, ignorarId)) return 'Já existe um local com esse nome.';
    return null;
  }

  private persistir(lista: Armazenamento[]): void {
    this.armazenamentos.set(lista);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lista));
    } catch {
      // sem armazenamento disponível: segue só em memória
    }
  }

  private carregar(): Armazenamento[] {
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? (JSON.parse(bruto) as Armazenamento[]) : [];
    } catch {
      return [];
    }
  }
}
