import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../component_A/services/auth.service';

import {
  NegociacaoDetalhada,
  NovaNegociacao,
  StatusNegociacao,
  FormaPagamento,
} from '../models/negociacao.model';

import { ItemNegociacao } from '../models/item-negociacao.model';

interface NegociacaoApi {
  idNegociacao: number;
  idAnuncio: number;
  tituloAnuncio: string;
  idEmpresaSolicitante: number;
  nomeEmpresaSolicitante: string;
  idEmpresaAnunciante: number;
  nomeEmpresaAnunciante: string;
  unidadeMedida: string;
  quantidadeSolicitada: number;
  valorNegociado: number | null;
  formaPagamento: FormaPagamento | null;
  status: StatusNegociacao;
  dataSolicitacao: string;
  dataConclusao: string | null;
  confirmacaoAnunciante: boolean;
  confirmacaoSolicitante: boolean;
}

interface ItemNegociacaoApi {
  idItem: number;
  idNegociacao: number;
  idLote: number;
  nomeResiduo: string;
  unidadeMedida: string;
  quantidade: number;
}

export interface RespostaSolicitacaoNegociacao {
  mensagem: string;
  id: number;
}

@Injectable({
  providedIn: 'root',
})
export class NegociacaoService {
  private readonly apiUrl = `${environment.apiUrl}/negociacoes`;
  private readonly itensUrl = `${environment.apiUrl}/itens-negociacao`;

  constructor(
    private readonly http: HttpClient,
    private readonly auth: AuthService,
  ) {}

  listar(): Observable<NegociacaoDetalhada[]> {
    return this.http
      .get<NegociacaoApi[]>(this.apiUrl)
      .pipe(map((negociacoes) => negociacoes.map((item) => this.mapear(item))));
  }

  buscarPorId(id: number): Observable<NegociacaoDetalhada> {
    return this.http
      .get<NegociacaoApi>(`${this.apiUrl}/${id}`)
      .pipe(map((negociacao) => this.mapear(negociacao)));
  }

  criar(dados: NovaNegociacao): Observable<RespostaSolicitacaoNegociacao> {
    const idEmpresaSolicitante = this.auth.usuario()?.idEmpresa;
    if (idEmpresaSolicitante === undefined) {
      return throwError(() => new Error('Sessão inválida: empresa não identificada.'));
    }

    return this.http.post<RespostaSolicitacaoNegociacao>(this.apiUrl, {
      idAnuncio: dados.id_anuncio,
      idEmpresaSolicitante,
      quantidadeSolicitada: dados.quantidade_solicitada,
      valorNegociado: dados.valor_negociado,
      formaPagamento: dados.forma_pagamento,
    });
  }

  itens(id: number): Observable<ItemNegociacao[]> {
    return this.http
      .get<ItemNegociacaoApi[]>(`${this.itensUrl}/negociacao/${id}`)
      .pipe(
        map((itens) =>
          itens.map((item) => ({
            id_item: item.idItem,
            id_negociacao: item.idNegociacao,
            id_lote: item.idLote,
            quantidade: item.quantidade,
            nome_residuo: item.nomeResiduo,
          })),
        ),
      );
  }

  atualizarStatus(id: number, status: StatusNegociacao): Observable<void> {
    const idEmpresaResponsavel = this.auth.usuario()?.idEmpresa;
    if (idEmpresaResponsavel === undefined) {
      return throwError(() => new Error('Sessão inválida: empresa não identificada.'));
    }

    const acoes: Partial<Record<StatusNegociacao, string>> = {
      ACEITA: 'aceitar',
      RECUSADA: 'recusar',
      CANCELADA: 'cancelar',
      CONCLUIDA: 'concluir',
    };
    const acao = acoes[status];
    if (!acao) {
      return throwError(() => new Error(`Transição de status não suportada: ${status}.`));
    }

    return this.http.patch<void>(`${this.apiUrl}/${id}/${acao}`, {
      idEmpresaResponsavel,
    });
  }

  definirPagamento(
    id: number,
    valor: number | null,
    forma: FormaPagamento | null,
  ): Observable<void> {
    const idEmpresaResponsavel = this.auth.usuario()?.idEmpresa;
    if (idEmpresaResponsavel === undefined) {
      return throwError(() => new Error('Sessão inválida: empresa não identificada.'));
    }

    return this.http.patch<void>(`${this.apiUrl}/${id}/pagamento`, {
      idEmpresaResponsavel,
      valorNegociado: valor,
      formaPagamento: forma,
    });
  }

  private mapear(item: NegociacaoApi): NegociacaoDetalhada {
    return {
      id_negociacao: item.idNegociacao,
      id_anuncio: item.idAnuncio,
      id_empresa_solicitante: item.idEmpresaSolicitante,
      quantidade_solicitada: item.quantidadeSolicitada,
      valor_negociado: item.valorNegociado,
      data_solicitacao: item.dataSolicitacao,
      data_conclusao: item.dataConclusao,
      forma_pagamento: item.formaPagamento,
      status: item.status,
      confirmacao_anunciante: item.confirmacaoAnunciante,
      confirmacao_solicitante: item.confirmacaoSolicitante,
      titulo_anuncio: item.tituloAnuncio,
      empresa_solicitante: item.nomeEmpresaSolicitante,
      empresa_anunciante: item.nomeEmpresaAnunciante,
      id_empresa_anunciante: item.idEmpresaAnunciante,
      unidade_medida: item.unidadeMedida,
    };
  }
}