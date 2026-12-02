import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
    Negociacao,
    NegociacaoDetalhada
} from '../models/negociacao.model';

@Injectable({
    providedIn: 'root'
})
export class NegociacaoService {

    // TODO: Inserir a URL da API de negociações.
    private apiUrl = '';

    constructor(private http: HttpClient) {}

    // Verifica se a URL foi configurada.
    apiConfigurada(): boolean {
        return this.apiUrl.trim() !== '';
    }

    // Lista as negociações.
    listar(): Observable<NegociacaoDetalhada[]> {
        return this.http.get<NegociacaoDetalhada[]>(this.apiUrl);
    }

    // Busca uma negociação pelo ID.
    buscarPorId(id: number): Observable<NegociacaoDetalhada> {
        return this.http.get<NegociacaoDetalhada>(
            `${this.apiUrl}/${id}`
        );
    }

    // Cria uma solicitação de negociação.
    criar(dados: Partial<Negociacao>): Observable<Negociacao> {
        return this.http.post<Negociacao>(this.apiUrl, dados);
    }

    // Atualiza o status de uma negociação.
    atualizarStatus(id: number, status: string): Observable<void> {
        return this.http.patch<void>(
            `${this.apiUrl}/${id}/status`,
            { status }
        );
    }
}