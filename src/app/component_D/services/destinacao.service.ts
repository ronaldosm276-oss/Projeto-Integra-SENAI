import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DebugSessionService } from '../../shared/debug-session.service';
import { DemoDataService } from '../../shared/demo-data.service';
import type { Destinacao, DestinacaoDetalhada } from '../models/destinacao.model';

const TIPOS: Destinacao['tipo_destinacao'][] = ['REUTILIZAÇÃO', 'RECICLAGEM', 'TRATAMENTO'];

@Injectable({ providedIn: 'root' })
export class DestinacaoService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);

  /** Legado: as telas ainda consultam isso. Remover na Etapa 8. */
  modoDemonstrativoAtivo(): boolean { return true; }

  listar(): Observable<DestinacaoDetalhada[]> {
    return of(this.visiveis().map((row) => this.detalhar(row)));
  }

  buscarPorId(id: number): Observable<DestinacaoDetalhada> {
    const row = this.visiveis().find((item) => item.id_destinacao === id);
    return row ? of(this.detalhar(row)) : this.falha('Destinação não encontrada.');
  }

  atualizarStatus(_id: number, _status: string): Observable<void> {
    return this.falha('O modelo não possui status de destinação.');
  }

  /** Registra uma destinacao a partir de negociacoes CONCLUIDAS (momento exato ainda em decisao). */
  registrar(dados: Omit<Destinacao, 'id_destinacao'>, idsNegociacoes: number[]): Observable<Destinacao> {
    const sessao = this.session.session();
    if (!sessao) return this.falha('Sessão encerrada.');
    if (dados.id_empresa_remetente === dados.id_empresa_destinataria) return this.falha('Remetente e destinatária devem ser empresas diferentes.');
    if (sessao.companyId !== null && ![dados.id_empresa_remetente, dados.id_empresa_destinataria].includes(sessao.companyId)) {
      return this.falha('Sua empresa precisa participar da destinação.');
    }
    if (!TIPOS.includes(dados.tipo_destinacao)) return this.falha('Tipo de destinação inválido.');
    if (idsNegociacoes.length === 0) return this.falha('Vincule ao menos uma negociação concluída.');

    for (const id of idsNegociacoes) {
      const negociacao = this.data.collection('negotiations').find((item) => item.id_negociacao === id);
      if (!negociacao || negociacao.status !== 'CONCLUIDA') return this.falha(`A negociação #${id} não está concluída.`);
      const { sellerId, buyerId } = this.data.negotiationCompanies(negociacao);
      const par = new Set([sellerId, buyerId]);
      if (!par.has(dados.id_empresa_remetente) || !par.has(dados.id_empresa_destinataria)) {
        return this.falha(`A negociação #${id} não pertence às empresas informadas.`);
      }
    }

    const nova: Destinacao = { ...dados, id_destinacao: this.data.nextId('destinations') };
    this.data.save('destinations', [...this.data.collection('destinations'), nova]);
    this.data.save('destinationNegotiations', [
      ...this.data.collection('destinationNegotiations'),
      ...idsNegociacoes.map((id) => ({ id_destinacao: nova.id_destinacao, id_negociacao: id })),
    ]);
    return of(nova);
  }

  private visiveis(): Destinacao[] {
    const companyId = this.session.session()?.companyId;
    const rows = this.data.collection('destinations');
    if (companyId === undefined) return [];
    if (companyId === null) return rows;
    return rows.filter((row) => row.id_empresa_remetente === companyId || row.id_empresa_destinataria === companyId);
  }

  private detalhar(row: Destinacao): DestinacaoDetalhada {
    const companies = this.data.collection('companies');
    const nome = (id: number): string => {
      const empresa = companies.find((item) => item.idEmpresa === id);
      return empresa?.nomeFantasia ?? empresa?.razaoSocial ?? '';
    };
    return {
      ...row,
      empresa_remetente: nome(row.id_empresa_remetente),
      empresa_destinataria: nome(row.id_empresa_destinataria),
      ids_negociacoes: this.data.collection('destinationNegotiations')
        .filter((link) => link.id_destinacao === row.id_destinacao)
        .map((link) => link.id_negociacao),
    };
  }

  private falha<T>(mensagem: string): Observable<T> {
    return throwError(() => new Error(mensagem));
  }
}