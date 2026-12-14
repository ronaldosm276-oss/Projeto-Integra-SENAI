import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnuncioDetalhado } from '../models/anuncio.model';
import { AnuncioService } from '../services/anuncio.service';

@Component({
  selector: 'app-marketplace',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './marketplace.html',
  styleUrl: './marketplace.css',
})
export class Marketplace {
  private readonly service = inject(AnuncioService);
  protected readonly erro = signal('');
  protected readonly carregando = signal(true);
  protected readonly anuncios = signal<AnuncioDetalhado[]>([]);
  constructor() {
    this.service.listar().subscribe({
      next: (dados) => {
        this.anuncios.set(dados);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os anúncios. Verifique a API.');
        this.carregando.set(false);
      },
    });
  }
  protected readonly pesquisa = signal('');
  protected readonly modalidade = signal('Todas');
  protected readonly classificacao = signal('Todas');
  protected readonly possuiFiltros = computed(
    () =>
      Boolean(this.pesquisa().trim()) ||
      this.modalidade() !== 'Todas' ||
      this.classificacao() !== 'Todas',
  );
  protected readonly anunciosFiltrados = computed(() => {
    const term = this.pesquisa().trim().toLocaleLowerCase('pt-BR');
    return this.anuncios().filter((item) => {
      const waste = item.residuo;
      const text = `${item.titulo} ${item.descricao} ${waste?.nome ?? ''}`.toLocaleLowerCase(
        'pt-BR',
      );
      return (
        item.status === 'ATIVO' &&
        (!term || text.includes(term)) &&
        (this.modalidade() === 'Todas' || item.modalidade === this.modalidade()) &&
        (this.classificacao() === 'Todas' || waste?.classificacao === this.classificacao())
      );
    });
  });
  protected atualizarPesquisa(e: Event): void {
    this.pesquisa.set((e.target as HTMLInputElement).value);
  }
  protected atualizarModalidade(e: Event): void {
    this.modalidade.set((e.target as HTMLSelectElement).value);
  }
  protected atualizarClassificacao(e: Event): void {
    this.classificacao.set((e.target as HTMLSelectElement).value);
  }
  protected residuoDo(anuncio: AnuncioDetalhado) {
    return anuncio.residuo;
  }
  protected empresaDo(anuncio: AnuncioDetalhado) {
    return anuncio.empresa;
  }
  protected imagemUrl(anuncio: AnuncioDetalhado): string | null {
    return anuncio.imagemUrl ?? null;
  }
  protected limparFiltros(): void {
    this.pesquisa.set('');
    this.modalidade.set('Todas');
    this.classificacao.set('Todas');
  }
  protected classeModalidade(anuncio: AnuncioDetalhado): string {
    return anuncio.modalidade.toLocaleLowerCase('pt-BR');
  }
}
