
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { MensagemDetalhada } from '../models/mensagem.model';

@Injectable({
    providedIn: 'root'
})
export class MensagemService {

    // Lembrar de inserir a URL da API de mensagens.
    private apiUrl = '';

    constructor(private http: HttpClient) {}

    // Verifica se a URL foi configurada.
    apiConfigurada(): boolean {
        return this.apiUrl.trim() !== '';
    }

    // Lista as mensagens de uma negociação.
    listarPorNegociacao(
        idNegociacao: number
    ): Observable<MensagemDetalhada[]> {

        return this.http.get<MensagemDetalhada[]>(
            `${this.apiUrl}/negociacao/${idNegociacao}`
        );
    }

    // Envia uma mensagem em uma negociação.
    enviar(
        idNegociacao: number,
        mensagem: string
    ): Observable<MensagemDetalhada> {

        return this.http.post<MensagemDetalhada>(
            this.apiUrl,
            {
                id_negociacao: idNegociacao,
                mensagem: mensagem
            }
        );
    }
}
