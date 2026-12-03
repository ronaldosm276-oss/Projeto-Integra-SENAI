import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DemoDataService } from '../../shared/demo-data.service';
import { Negociacao, NegociacaoDetalhada } from '../models/negociacao.model';

@Injectable({ providedIn: 'root' })
export class NegociacaoService {
  private readonly data = inject(DemoDataService);
  modoDemonstrativoAtivo(): boolean { return false; }
  listar(): Observable<NegociacaoDetalhada[]> {
    const rows = this.data.collection('negotiations');
    return of(rows.map((row) => {
      const anuncio = this.data.collection('listings').find((item) => item.idAnuncio === row.id_anuncio);
      const seller = anuncio ? this.data.companyForListing(anuncio) : undefined;
      const buyer = this.data.collection('companies').find((item) => item.idEmpresa === row.id_empresa_solicitante);
      const waste = anuncio ? this.data.wasteForListing(anuncio) : undefined;
      return { ...row, titulo_anuncio: anuncio?.titulo ?? '', empresa_solicitante: buyer?.nomeFantasia ?? buyer?.razaoSocial ?? '', empresa_anunciante: seller?.nomeFantasia ?? seller?.razaoSocial ?? '', id_empresa_anunciante: seller?.idEmpresa ?? 0, unidade_medida: waste?.unidadeMedida ?? '' };
    }));
  }
  buscarPorId(id: number): Observable<NegociacaoDetalhada> {
    return this.listar().pipe((source) => new Observable((subscriber) => source.subscribe({ next: (rows) => { const item = rows.find((row) => row.id_negociacao === id); if (item) subscriber.next(item); else subscriber.error(new Error('Negociação não encontrada')); }, error: (error) => subscriber.error(error), complete: () => subscriber.complete() })));
  }
  criar(_dados: Partial<Negociacao>): Observable<Negociacao> { return throwError(() => new Error('A criação aguarda endpoint e contrato da API.')); }
  atualizarStatus(_id: number, _status: Negociacao['status']): Observable<void> { return throwError(() => new Error('A alteração aguarda endpoint da API.')); }
}
