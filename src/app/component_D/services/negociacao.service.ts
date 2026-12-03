import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DebugSessionService } from '../../shared/debug-session.service';
import { DemoDataService } from '../../shared/demo-data.service';
import type { ItemNegociacao } from '../models/item-negociacao.model';
import type { FormaPagamento, Negociacao, NegociacaoDetalhada, NovaNegociacao, StatusNegociacao } from '../models/negociacao.model';

const TRANSICOES: Record<StatusNegociacao, StatusNegociacao[]> = {
  PENDENTE: ['ACEITA', 'RECUSADA', 'CANCELADA'],
  ACEITA: ['CONCLUIDA', 'CANCELADA'],
  RECUSADA: [],
  CONCLUIDA: [],
  CANCELADA: [],
};

const FORMAS_PAGAMENTO: FormaPagamento[] = ['PIX', 'BOLETO', 'CRÉDITO', 'DÉBITO'];

@Injectable({ providedIn: 'root' })
export class NegociacaoService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);

  /** Legado: as telas ainda consultam isso. Remover na Etapa 8. */
  modoDemonstrativoAtivo(): boolean { return true; }

  listar(): Observable<NegociacaoDetalhada[]> {
    return of(this.visiveis().map((row) => this.detalhar(row)));
  }

  buscarPorId(id: number): Observable<NegociacaoDetalhada> {
    const row = this.visiveis().find((item) => item.id_negociacao === id);
    return row ? of(this.detalhar(row)) : this.falha('Negociação não encontrada.');
  }

  itens(id: number): Observable<ItemNegociacao[]> {
    if (!this.visiveis().some((item) => item.id_negociacao === id)) return this.falha('Negociação não encontrada.');
    return of(this.data.collection('negotiationItems').filter((item) => item.id_negociacao === id));
  }

  /** Empresa solicitante abre uma negociacao a partir de um anuncio. */
  criar(dados: NovaNegociacao): Observable<Negociacao> {
    const sessao = this.session.session();
    if (!sessao || sessao.cargo !== 'GESTOR' || sessao.companyId === null) {
      return this.falha('Somente o gestor de uma empresa pode solicitar negociações.');
    }
    const anuncio = this.data.collection('listings').find((item) => item.idAnuncio === dados.id_anuncio);
    if (!anuncio || !this.data.anuncioVigente(anuncio)) return this.falha('Anúncio indisponível.');
    const vendedor = this.data.companyForListing(anuncio);
    if (!vendedor) return this.falha('Empresa anunciante não encontrada.');
    if (vendedor.idEmpresa === sessao.companyId) return this.falha('Uma empresa não pode negociar com ela mesma.');

    const quantidade = dados.quantidade_solicitada;
    if (!Number.isFinite(quantidade) || quantidade <= 0) return this.falha('Informe uma quantidade positiva.');
    const disponivel = this.data.disponivelNoAnuncio(anuncio.idAnuncio);
    if (quantidade > disponivel) return this.falha(`Quantidade acima do disponível (${disponivel}).`);
    if (dados.valor_negociado !== null && (!Number.isFinite(dados.valor_negociado) || dados.valor_negociado < 0)) {
      return this.falha('O valor negociado não pode ser negativo.');
    }
    if (dados.forma_pagamento !== null && !FORMAS_PAGAMENTO.includes(dados.forma_pagamento)) {
      return this.falha('Forma de pagamento inválida.');
    }

    const nova: Negociacao = {
      id_negociacao: this.data.nextId('negotiations'),
      id_anuncio: anuncio.idAnuncio,
      id_empresa_solicitante: sessao.companyId,
      quantidade_solicitada: quantidade,
      valor_negociado: dados.valor_negociado,
      data_solicitacao: new Date().toISOString(),
      data_conclusao: null,
      forma_pagamento: dados.forma_pagamento,
      status: 'PENDENTE',
    };
    this.data.save('negotiations', [...this.data.collection('negotiations'), nova]);
    this.data.save('negotiationItems', [
      ...this.data.collection('negotiationItems'),
      { id_item: this.data.nextId('negotiationItems'), id_negociacao: nova.id_negociacao, id_lote: anuncio.idLote, quantidade },
    ]);
    return of(nova);
  }

  /** Valor e forma de pagamento: as duas partes podem registrar enquanto a negociacao estiver aberta. */
  definirPagamento(id: number, valor: number | null, forma: FormaPagamento | null): Observable<void> {
    const row = this.visiveis().find((item) => item.id_negociacao === id);
    if (!row) return this.falha('Negociação não encontrada.');
    if (row.status !== 'PENDENTE' && row.status !== 'ACEITA') return this.falha('A negociação já foi encerrada.');
    if (!this.ehParte(row)) return this.falha('Você não participa desta negociação.');
    if (valor !== null && (!Number.isFinite(valor) || valor < 0)) return this.falha('O valor não pode ser negativo.');
    if (forma !== null && !FORMAS_PAGAMENTO.includes(forma)) return this.falha('Forma de pagamento inválida.');
    this.atualizarLinha(id, { valor_negociado: valor, forma_pagamento: forma });
    return of(undefined);
  }

  atualizarStatus(id: number, status: Negociacao['status']): Observable<void> {
    const row = this.visiveis().find((item) => item.id_negociacao === id);
    if (!row) return this.falha('Negociação não encontrada.');
    if (!TRANSICOES[row.status].includes(status)) return this.falha(`Não é possível mudar de ${row.status} para ${status}.`);

    const companyId = this.session.session()?.companyId ?? null;
    const { sellerId, buyerId } = this.data.negotiationCompanies(row);
    const ehVendedor = companyId !== null && companyId === sellerId;
    const ehComprador = companyId !== null && companyId === buyerId;
    const permitido = status === 'CANCELADA'
      ? (row.status === 'PENDENTE' ? ehComprador : ehVendedor || ehComprador)
      : ehVendedor;
    if (!permitido) return this.falha('Sua empresa não pode realizar esta ação.');

    if (status === 'ACEITA' && row.quantidade_solicitada > this.data.disponivelNoAnuncio(row.id_anuncio)) {
      return this.falha('A quantidade solicitada não está mais disponível.');
    }
    if (status === 'CONCLUIDA') {
      if ((row.valor_negociado ?? 0) > 0 && !row.forma_pagamento) return this.falha('Registre a forma de pagamento antes de concluir.');
      const itens = this.data.collection('negotiationItems').filter((item) => item.id_negociacao === id);
      if (itens.some((item) => item.quantidade > this.data.saldoDoLote(item.id_lote))) {
        return this.falha('O saldo do lote é insuficiente para concluir.');
      }
    }

    this.atualizarLinha(id, { status, data_conclusao: status === 'CONCLUIDA' ? new Date().toISOString() : row.data_conclusao });
    return of(undefined);
  }

  // ---------- internos ----------

  /** Empresa da sessao: so enxerga negociacoes em que participa (admin enxerga todas). */
  private visiveis(): Negociacao[] {
    const companyId = this.session.session()?.companyId;
    const rows = this.data.collection('negotiations');
    if (companyId === undefined) return [];
    if (companyId === null) return rows;
    return rows.filter((row) => {
      const { sellerId, buyerId } = this.data.negotiationCompanies(row);
      return sellerId === companyId || buyerId === companyId;
    });
  }

  private ehParte(row: Negociacao): boolean {
    const companyId = this.session.session()?.companyId ?? null;
    const { sellerId, buyerId } = this.data.negotiationCompanies(row);
    return companyId !== null && (companyId === sellerId || companyId === buyerId);
  }

  private atualizarLinha(id: number, alteracoes: Partial<Negociacao>): void {
    this.data.save('negotiations', this.data.collection('negotiations').map((item) => item.id_negociacao === id ? { ...item, ...alteracoes } : item));
  }

  private detalhar(row: Negociacao): NegociacaoDetalhada {
    const anuncio = this.data.collection('listings').find((item) => item.idAnuncio === row.id_anuncio);
    const seller = anuncio ? this.data.companyForListing(anuncio) : undefined;
    const buyer = this.data.collection('companies').find((item) => item.idEmpresa === row.id_empresa_solicitante);
    const waste = anuncio ? this.data.wasteForListing(anuncio) : undefined;
    return {
      ...row,
      titulo_anuncio: anuncio?.titulo ?? '',
      empresa_solicitante: buyer?.nomeFantasia ?? buyer?.razaoSocial ?? '',
      empresa_anunciante: seller?.nomeFantasia ?? seller?.razaoSocial ?? '',
      id_empresa_anunciante: seller?.idEmpresa ?? 0,
      unidade_medida: waste?.unidadeMedida ?? '',
    };
  }

  private falha<T>(mensagem: string): Observable<T> {
    return throwError(() => new Error(mensagem));
  }
}