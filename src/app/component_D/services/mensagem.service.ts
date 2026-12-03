import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DebugSessionService } from '../../shared/debug-session.service';
import { DemoDataService } from '../../shared/demo-data.service';
import type { MensagemDetalhada } from '../models/mensagem.model';

const LIMITE_MENSAGEM = 2000;

@Injectable({ providedIn: 'root' })
export class MensagemService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);

  /** Legado: as telas ainda consultam isso. Remover na Etapa 8. */
  modoDemonstrativoAtivo(): boolean { return true; }

  listarPorNegociacao(idNegociacao: number): Observable<MensagemDetalhada[]> {
    if (!this.participa(idNegociacao)) return this.falha('Negociação não encontrada.');
    const users = this.data.collection('users');
    return of(
      this.data.collection('messages')
        .filter((row) => row.id_negociacao === idNegociacao)
        .map((row) => ({ ...row, nome_usuario: users.find((user) => user.idUsuario === row.id_usuario)?.nome ?? '' })),
    );
  }

  enviar(idNegociacao: number, mensagem: string): Observable<MensagemDetalhada> {
    const sessao = this.session.session();
    if (!sessao) return this.falha('Sessão encerrada.');
    if (!this.participa(idNegociacao)) return this.falha('Você não participa desta negociação.');
    const texto = mensagem.trim();
    if (!texto) return this.falha('Digite uma mensagem.');
    if (texto.length > LIMITE_MENSAGEM) return this.falha(`A mensagem deve ter até ${LIMITE_MENSAGEM} caracteres.`);

    const nova = {
      id_mensagem: this.data.nextId('messages'),
      id_negociacao: idNegociacao,
      id_usuario: sessao.userId,
      mensagem: texto,
      data_envio: new Date().toISOString(),
    };
    this.data.save('messages', [...this.data.collection('messages'), nova]);
    return of({ ...nova, nome_usuario: sessao.name });
  }

  private participa(idNegociacao: number): boolean {
    const companyId = this.session.session()?.companyId ?? null;
    const row = this.data.collection('negotiations').find((item) => item.id_negociacao === idNegociacao);
    if (!row || companyId === null) return false;
    const { sellerId, buyerId } = this.data.negotiationCompanies(row);
    return companyId === sellerId || companyId === buyerId;
  }

  private falha<T>(mensagem: string): Observable<T> {
    return throwError(() => new Error(mensagem));
  }
}