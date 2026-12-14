import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { Destinacao, DestinacaoDetalhada } from '../models/destinacao.model';

@Injectable({
  providedIn: 'root',
})
export class DestinacaoService {

  // Utiliza a URL base definida no environment e adiciona
  // a rota /destinacoes, responsável pelo gerenciamento das destinações de resíduos.
  // Exemplo: /api/destinacoes
  private apiUrl = `${environment.apiUrl}/destinacoes`;

  constructor(private http: HttpClient) {}

  listar(): Observable<DestinacaoDetalhada[]> {
    return this.http.get<DestinacaoDetalhada[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<DestinacaoDetalhada> {
    return this.http.get<DestinacaoDetalhada>(`${this.apiUrl}/${id}`);
  }

  registrar(
    dados: Omit<Destinacao, 'id_destinacao'>,
    idsNegociacoes: number[],
  ): Observable<Destinacao> {
    return this.http.post<Destinacao>(this.apiUrl, {
      ...dados,
      ids_negociacoes: idsNegociacoes,
    });
  }
}
