import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoteDetalhado, NovoLote } from '../models/lote.model';

@Injectable({ providedIn: 'root' })
export class LoteService {

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /lotes, responsável pelo gerenciamento dos lotes de resíduos.
  // Exemplo: /api/lotes
  private url = `${environment.apiUrl}/lotes`;

  constructor(private http: HttpClient) {}
  listar(): Observable<LoteDetalhado[]> {
    return this.http.get<LoteDetalhado[]>(this.url);
  }
  criar(dados: NovoLote): Observable<LoteDetalhado> {
    return this.http.post<LoteDetalhado>(this.url, dados);
  }
  atualizar(id: number, dados: NovoLote): Observable<LoteDetalhado> {
    return this.http.put<LoteDetalhado>(`${this.url}/${id}`, dados);
  }
  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
