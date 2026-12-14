import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { MensagemDetalhada } from '../models/mensagem.model';

@Injectable({
  providedIn: 'root',
})
export class MensagemService {
  
  // Utiliza a URL base definida no environment e adiciona
  // a rota /mensagens, responsável pelo gerenciamento das mensagens das negociações.
  // Exemplo: /api/mensagens
  private apiUrl = `${environment.apiUrl}/mensagens`;

  constructor(private http: HttpClient) {}

  listarPorNegociacao(idNegociacao: number): Observable<MensagemDetalhada[]> {
    return this.http.get<MensagemDetalhada[]>(`${this.apiUrl}/negociacao/${idNegociacao}`);
  }

  enviar(idNegociacao: number, mensagem: string): Observable<MensagemDetalhada> {
    return this.http.post<MensagemDetalhada>(this.apiUrl, {
      id_negociacao: idNegociacao,
      mensagem: mensagem,
    });
  }
}
