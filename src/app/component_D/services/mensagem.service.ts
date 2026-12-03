import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DemoDataService } from '../../shared/demo-data.service';
import { MensagemDetalhada } from '../models/mensagem.model';

@Injectable({ providedIn: 'root' })
export class MensagemService {
  private readonly data = inject(DemoDataService);
  modoDemonstrativoAtivo(): boolean { return false; }
  listarPorNegociacao(id: number): Observable<MensagemDetalhada[]> {
    const users = this.data.collection('users');
    return of(this.data.collection('messages').filter((row) => row.id_negociacao === id).map((row) => ({ ...row, nome_usuario: users.find((user) => user.idUsuario === row.id_usuario)?.nome ?? '' })));
  }
  enviar(_id: number, _mensagem: string): Observable<MensagemDetalhada> { return throwError(() => new Error('O envio aguarda endpoint da API.')); }
}
