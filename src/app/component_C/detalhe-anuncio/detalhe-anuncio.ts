import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-detalhe-anuncio',
  imports: [RouterLink],
  templateUrl: './detalhe-anuncio.html',
  styleUrl: './detalhe-anuncio.css',
})
export class DetalheAnuncio {
  protected readonly idAnuncio = inject(ActivatedRoute).snapshot.paramMap.get('id');
}
