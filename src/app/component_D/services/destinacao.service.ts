import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';

import { Destinacao, DestinacaoDetalhada } from '../models/destinacao.model';

interface DestinacaoApi {
  idDestinacao: number;
  idEmpresaRemetente: number;
  nomeEmpresaRemetente: string;
  idEmpresaDestinataria: number;
  nomeEmpresaDestinataria: string;
  tipoDestinacao: Destinacao['tipo_destinacao'];
  dataDestinacao: string;
  idsNegociacoes: number[];
}

export interface RespostaDestinacao {
  mensagem: string;
  idDestinacao: number;
}

@Injectable({
  providedIn: 'root',
})
export class DestinacaoService {
  private readonly apiUrl = `${environment.apiUrl}/destinacoes`;

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<DestinacaoDetalhada[]> {
    return this.http
      .get<DestinacaoApi[]>(this.apiUrl)
      .pipe(map((destinacoes) => destinacoes.map((item) => this.mapear(item))));
  }

  buscarPorId(id: number): Observable<DestinacaoDetalhada> {
    return this.http
      .get<DestinacaoApi>(`${this.apiUrl}/${id}`)
      .pipe(map((destinacao) => this.mapear(destinacao)));
  }

  registrar(
    dados: Omit<Destinacao, 'id_destinacao'>,
    idsNegociacoes: number[],
  ): Observable<RespostaDestinacao> {
    return this.http.post<RespostaDestinacao>(this.apiUrl, {
      idEmpresaRemetente: dados.id_empresa_remetente,
      idEmpresaDestinataria: dados.id_empresa_destinataria,
      tipoDestinacao: dados.tipo_destinacao,
      dataDestinacao: dados.data_destinacao,
      idsNegociacoes,
    });
  }

  private mapear(item: DestinacaoApi): DestinacaoDetalhada {
    return {
      id_destinacao: item.idDestinacao,
      id_empresa_remetente: item.idEmpresaRemetente,
      id_empresa_destinataria: item.idEmpresaDestinataria,
      tipo_destinacao: item.tipoDestinacao,
      data_destinacao: item.dataDestinacao,
      empresa_remetente: item.nomeEmpresaRemetente,
      empresa_destinataria: item.nomeEmpresaDestinataria,
      ids_negociacoes: item.idsNegociacoes,
    };
  }
}
