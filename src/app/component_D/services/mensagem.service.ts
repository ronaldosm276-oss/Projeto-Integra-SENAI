import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Mensagem } from '../models/mensagem.model';

@Injectable({
    providedIn: 'root'
})
export class MensagemService {

    // TODO: Inserir a URL da API de mensagens.
    private apiUrl = '';

    constructor(private http: HttpClient) {}

    // Verifica se a URL foi configurada.
    apiConfigurada(): boolean {
        return this.apiUrl.trim() !== '';
    }

    // Lista as mensagens de uma negociação.
    listarPorNegociacao(idNegociacao: number): Observable<Mensagem[]> {
        return this.http.get<Mensagem[]>(
            `${this.apiUrl}/negociacao/${idNegociacao}`
        );
    }

    // Envia uma mensagem em uma negociação.
    enviar(idNegociacao: number, mensagem: string): Observable<Mensagem> {
        return this.http.post<Mensagem>(
            this.apiUrl,
            {
                id_negociacao: idNegociacao,
                mensagem: mensagem
            }
        );
    }
}