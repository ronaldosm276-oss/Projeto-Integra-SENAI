import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DemoDataService } from '../../shared/demo-data.service';
import { Destinacao, DestinacaoDetalhada } from '../models/destinacao.model';

@Injectable({ providedIn: 'root' })
export class DestinacaoService {
  private readonly data = inject(DemoDataService);
  modoDemonstrativoAtivo(): boolean { return false; }
  listar(): Observable<DestinacaoDetalhada[]> {
    return of(this.data.collection('destinations').map((row) => ({
      ...row,
      empresa_remetente: this.data.collection('companies').find((c) => c.idEmpresa === row.id_empresa_remetente)?.nomeFantasia ?? '',
      empresa_destinataria: this.data.collection('companies').find((c) => c.idEmpresa === row.id_empresa_destinataria)?.nomeFantasia ?? '',
      ids_negociacoes: this.data.collection('destinationNegotiations').filter((link) => link.id_destinacao === row.id_destinacao).map((link) => link.id_negociacao),
    })));
  }
  buscarPorId(id: number): Observable<DestinacaoDetalhada> {
    return this.listar().pipe((source) => new Observable((subscriber) => source.subscribe({ next: (rows) => { const item = rows.find((row) => row.id_destinacao === id); if (item) subscriber.next(item); else subscriber.error(new Error('Destinação não encontrada')); }, error: (error) => subscriber.error(error), complete: () => subscriber.complete() })));
  }
  atualizarStatus(_id: number, _status: string): Observable<void> { return throwError(() => new Error('O modelo não possui status de destinação.')); }
  registrar(_dados: Omit<Destinacao, 'id_destinacao'>, _idsNegociacoes: number[]): Observable<Destinacao> { return throwError(() => new Error('O registro aguarda contrato da API.')); }
}
