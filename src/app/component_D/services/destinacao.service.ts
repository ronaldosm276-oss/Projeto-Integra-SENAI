import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Destinacao } from '../models/destinacao.model';

@Injectable({
    providedIn: 'root'
})
export class DestinacaoService {

    // TODO: Inserir a URL da API de destinações.
    private apiUrl = '';

    constructor(private http: HttpClient) {}

    // Verifica se a URL foi configurada.
    apiConfigurada(): boolean {
        return this.apiUrl.trim() !== '';
    }

    // Lista as destinações.
    listar(): Observable<Destinacao[]> {
        return this.http.get<Destinacao[]>(this.apiUrl);
    }

    // Busca uma destinação pelo ID.
    buscarPorId(id: number): Observable<Destinacao> {
        return this.http.get<Destinacao>(
            `${this.apiUrl}/${id}`
        );
    }

    // Registra uma destinação e suas negociações associadas.
    registrar(
        dados: Omit<Destinacao, 'id_destinacao'>,
        idsNegociacoes: number[]
    ): Observable<Destinacao> {

        return this.http.post<Destinacao>(
            this.apiUrl,
            {
                ...dados,
                ids_negociacoes: idsNegociacoes
            }
        );
    }
}