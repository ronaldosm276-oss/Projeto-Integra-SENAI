import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../component_A/services/auth.service';
import { MensagemDetalhada } from '../models/mensagem.model';

interface MensagemApi {
  idMensagem: number;
  idNegociacao: number;
  idUsuario: number;
  nomeUsuario: string;
  conteudo: string;
  dataEnvio: string;
}

@Injectable({
  providedIn: 'root',
})
export class MensagemService {
  private readonly apiUrl = `${environment.apiUrl}/mensagens`;

  constructor(
    private readonly http: HttpClient,
    private readonly auth: AuthService,
  ) {}

  listarPorNegociacao(idNegociacao: number): Observable<MensagemDetalhada[]> {
    const idUsuario = this.auth.usuario()?.idUsuario;
    if (idUsuario === undefined) {
      return throwError(() => new Error('Sessão inválida: usuário não identificado.'));
    }

    return this.http
      .get<MensagemApi[]>(`${this.apiUrl}/negociacao/${idNegociacao}`, {
        params: new HttpParams().set('idUsuario', idUsuario),
      })
      .pipe(map((mensagens) => mensagens.map((mensagem) => this.mapear(mensagem))));
  }

  enviar(idNegociacao: number, mensagem: string): Observable<MensagemDetalhada> {
    const idUsuario = this.auth.usuario()?.idUsuario;
    if (idUsuario === undefined) {
      return throwError(() => new Error('Sessão inválida: usuário não identificado.'));
    }

    return this.http
      .post<MensagemApi>(this.apiUrl, {
        idNegociacao,
        idUsuario,
        conteudo: mensagem,
      })
      .pipe(map((resposta) => this.mapear(resposta)));
  }

  private mapear(mensagem: MensagemApi): MensagemDetalhada {
    return {
      id_mensagem: mensagem.idMensagem,
      id_negociacao: mensagem.idNegociacao,
      id_usuario: mensagem.idUsuario,
      nome_usuario: mensagem.nomeUsuario,
      mensagem: mensagem.conteudo,
      data_envio: mensagem.dataEnvio,
    };
  }
}
