import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Negociacao,
  NegociacaoDetalhada,
  NovaNegociacao,
  StatusNegociacao,
  FormaPagamento,
} from '../models/negociacao.model';

import { ItemNegociacao } from '../models/item-negociacao.model';

@Injectable({
  providedIn: 'root',
})
export class NegociacaoService {
  
  // Utiliza a URL base definida no environment e adiciona
  // a rota /negociacoes, responsável pelo gerenciamento das negociações.
  // Exemplo: /api/negociacoes
  private apiUrl = `${environment.apiUrl}/negociacoes`;

  constructor(private http: HttpClient) {}

  listar(): Observable<NegociacaoDetalhada[]> {
    return this.http.get<NegociacaoDetalhada[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<NegociacaoDetalhada> {
    return this.http.get<NegociacaoDetalhada>(`${this.apiUrl}/${id}`);
  }

  criar(dados: NovaNegociacao): Observable<Negociacao> {
    return this.http.post<Negociacao>(this.apiUrl, dados);
  }

  itens(id: number): Observable<ItemNegociacao[]> {
    return this.http.get<ItemNegociacao[]>(`${this.apiUrl}/${id}/itens`);
  }

  atualizarStatus(id: number, status: StatusNegociacao): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/status`, { status });
  }

  definirPagamento(
    id: number,
    valor: number | null,
    forma: FormaPagamento | null,
  ): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/pagamento`, {
      valor_negociado: valor,
      forma_pagamento: forma,
    });
  }
}
