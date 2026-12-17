import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Solicitacao,
  RespostaSolicitacao
} from '../models/solicitacao.model';

@Injectable({
  providedIn: 'root',
})
export class SolicitacaoService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/SolicitacaoCadastro`;

  // Listar todas as solicitações
  listarSolicitacoes(): Observable<Solicitacao[]> {
    return this.http.get<Solicitacao[]>(this.apiUrl);
  }

  // Buscar solicitação pelo ID da empresa
  buscarSolicitacao(id: number): Observable<Solicitacao> {
    return this.http.get<Solicitacao>(
      `${this.apiUrl}/${id}`
    );
  }

  // Aprovar empresa
  aprovar(id: number): Observable<RespostaSolicitacao> {
    return this.http.patch<RespostaSolicitacao>(
      `${this.apiUrl}/${id}/aprovar`,
      null
    );
  }

  // Reprovar empresa
  reprovar(id: number): Observable<RespostaSolicitacao> {
    return this.http.patch<RespostaSolicitacao>(
      `${this.apiUrl}/${id}/reprovar`,
      null
    );
  }

  // Suspender empresa
  suspender(id: number): Observable<RespostaSolicitacao> {
    return this.http.patch<RespostaSolicitacao>(
      `${this.apiUrl}/${id}/suspender`,
      null
    );
  }

  // Reativar empresa
  reativar(id: number): Observable<RespostaSolicitacao> {
    return this.http.patch<RespostaSolicitacao>(
      `${this.apiUrl}/${id}/reativar`,
      null
    );
  }

  // Reabrir solicitação
  reabrir(id: number): Observable<RespostaSolicitacao> {
    return this.http.patch<RespostaSolicitacao>(
      `${this.apiUrl}/${id}/reabrir`,
      null
    );
  }
}