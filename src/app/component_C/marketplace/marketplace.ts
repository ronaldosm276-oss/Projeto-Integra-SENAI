import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Anuncio } from '../models/anuncio.model';

@Component({
  selector: 'app-marketplace',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './marketplace.html',
  styleUrl: './marketplace.css',
})
export class Marketplace {
  // A consulta real será ligada quando o backend disponibilizar um endpoint de anúncios.
  protected readonly anuncios = signal<Anuncio[]>([]);
  protected readonly pesquisa = signal('');
  protected readonly modalidade = signal('Todas');
  protected readonly classificacao = signal('Todas');
  protected readonly possuiFiltros = computed(() =>
    Boolean(this.pesquisa().trim()) || this.modalidade() !== 'Todas' || this.classificacao() !== 'Todas',
  );

  protected readonly anunciosFiltrados = computed(() => {
    const termo = this.pesquisa().trim().toLocaleLowerCase('pt-BR');
    return this.anuncios().filter((anuncio) => {
      const texto = `${anuncio.titulo} ${anuncio.descricao}`.toLocaleLowerCase('pt-BR');
      return (!termo || texto.includes(termo)) &&
        (this.modalidade() === 'Todas' || anuncio.modalidade === this.modalidade());
    });
  });

  protected atualizarPesquisa(event: Event): void { this.pesquisa.set((event.target as HTMLInputElement).value); }
  protected atualizarModalidade(event: Event): void { this.modalidade.set((event.target as HTMLSelectElement).value); }
  protected atualizarClassificacao(event: Event): void { this.classificacao.set((event.target as HTMLSelectElement).value); }

  protected limparFiltros(): void {
    this.pesquisa.set('');
    this.modalidade.set('Todas');
    this.classificacao.set('Todas');
  }

  protected classeModalidade(anuncio: Anuncio): string {
    return anuncio.modalidade.toLocaleLowerCase('pt-BR');
  }
}
