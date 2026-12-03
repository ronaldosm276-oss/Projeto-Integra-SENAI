import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { RouterLink } from '@angular/router';
import { Anuncio } from '../models/anuncio.model';
import { DemoDataService } from '../../shared/demo-data.service';
registerLocaleData(localePt);

@Component({ selector: 'app-marketplace', imports: [CurrencyPipe, DatePipe, DecimalPipe, RouterLink], templateUrl: './marketplace.html', styleUrl: './marketplace.css' })
export class Marketplace {
  private readonly data = inject(DemoDataService);
  protected readonly anuncios = computed<Anuncio[]>(() => this.data.collection('listings'));
  protected readonly pesquisa = signal('');
  protected readonly modalidade = signal('Todas');
  protected readonly classificacao = signal('Todas');
  protected readonly possuiFiltros = computed(() => Boolean(this.pesquisa().trim()) || this.modalidade() !== 'Todas' || this.classificacao() !== 'Todas');
  protected readonly anunciosFiltrados = computed(() => {
    const term = this.pesquisa().trim().toLocaleLowerCase('pt-BR');
    return this.anuncios().filter((item) => {
      const waste = this.data.wasteForListing(item);
      const text = `${item.titulo} ${item.descricao} ${waste?.nome ?? ''}`.toLocaleLowerCase('pt-BR');
      return this.data.anuncioVigente(item) && (!term || text.includes(term)) &&
        (this.modalidade() === 'Todas' || item.modalidade === this.modalidade()) &&
        (this.classificacao() === 'Todas' || waste?.classificacao === this.classificacao());
    });
  });
  protected atualizarPesquisa(e: Event): void { this.pesquisa.set((e.target as HTMLInputElement).value); }
  protected atualizarModalidade(e: Event): void { this.modalidade.set((e.target as HTMLSelectElement).value); }
  protected atualizarClassificacao(e: Event): void { this.classificacao.set((e.target as HTMLSelectElement).value); }
  protected residuoDo(anuncio: Anuncio) { return this.data.wasteForListing(anuncio); }
  protected empresaDo(anuncio: Anuncio) { return this.data.companyForListing(anuncio); }
  protected imagemUrl(anuncio: Anuncio): string | null {
    const waste = this.residuoDo(anuncio);
    const image = waste && this.data.collection('images').find((item) => item.idResiduo === waste.idResiduo);
    return image ? this.data.imagePreview(image.idImagem) : null;
  }
  protected limparFiltros(): void { this.pesquisa.set(''); this.modalidade.set('Todas'); this.classificacao.set('Todas'); }
  protected classeModalidade(anuncio: Anuncio): string { return anuncio.modalidade.toLocaleLowerCase('pt-BR'); }
}
