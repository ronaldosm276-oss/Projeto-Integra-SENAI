import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { DemoDataService } from '../../shared/demo-data.service';

@Component({ selector: 'app-detalhe-anuncio', imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe], templateUrl: './detalhe-anuncio.html', styleUrl: './detalhe-anuncio.css' })
export class DetalheAnuncio {
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(DemoDataService);
  protected readonly id = signal(Number(this.route.snapshot.paramMap.get('id')));
  protected readonly anuncio = computed(() => this.data.collection('listings').find((item) => item.idAnuncio === this.id()));
  constructor() { this.route.paramMap.subscribe((params) => this.id.set(Number(params.get('id')))); }
  protected residuo() { const a = this.anuncio(); return a ? this.data.wasteForListing(a) : undefined; }
  protected lote() { const a = this.anuncio(); return a ? this.data.collection('batches').find((item) => item.idLote === a.idLote) : undefined; }
  protected empresa() { const a = this.anuncio(); return a ? this.data.companyForListing(a) : undefined; }
  protected imagemUrl(): string | null { const waste = this.residuo(); const img = waste && this.data.collection('images').find((item) => item.idResiduo === waste.idResiduo); return img ? this.data.imagePreview(img.idImagem) : null; }
}
