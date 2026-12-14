import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Armazenamento, NovoArmazenamento } from '../models/armazenamento.model';

@Injectable({ providedIn: 'root' })
export class ArmazenamentoService {

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /armazenamentos, responsável pelo gerenciamento dos locais de armazenamento.
  // Exemplo: /api/armazenamentos
  private url = `${environment.apiUrl}/armazenamentos`;

  constructor(private http: HttpClient) {}
  listar(): Observable<Armazenamento[]> {
    return this.http.get<Armazenamento[]>(this.url);
  }
  adicionar(dados: NovoArmazenamento): Observable<Armazenamento> {
    return this.http.post<Armazenamento>(this.url, dados);
  }
  atualizar(id: number, dados: NovoArmazenamento): Observable<Armazenamento> {
    return this.http.put<Armazenamento>(`${this.url}/${id}`, dados);
  }
  alterarAtivo(id: number, ativo: boolean): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/status`, { ativo });
  }
}
