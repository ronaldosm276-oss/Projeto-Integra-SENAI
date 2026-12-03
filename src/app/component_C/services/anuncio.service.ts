import { Injectable, computed, inject } from '@angular/core';
import { DebugSessionService } from '../../shared/debug-session.service';
import { DemoDataService } from '../../shared/demo-data.service';
import type { Anuncio, NovoAnuncio } from '../models/anuncio.model';

const MODALIDADES: Anuncio['modalidade'][] = ['VENDA', 'DOAÇÃO', 'TROCA'];

@Injectable({ providedIn: 'root' })
export class AnuncioService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);

  readonly anuncios = computed<Anuncio[]>(() => this.data.collection('listings'));
  /** ATIVO e nao expirado: o que aparece no marketplace. */
  readonly vigentes = computed(() => this.anuncios().filter((item) => this.data.anuncioVigente(item)));
  /** Anuncios da empresa da sessao (qualquer status). */
  readonly daEmpresa = computed(() => {
    const companyId = this.session.session()?.companyId;
    if (companyId === null || companyId === undefined) return [];
    return this.anuncios().filter((item) => this.data.companyForListing(item)?.idEmpresa === companyId);
  });

  /** Retorna a mensagem de erro, ou null quando publicou. */
  publicar(dados: NovoAnuncio): string | null {
    const sessao = this.session.session();
    const companyId = sessao?.companyId;
    if (sessao?.cargo !== 'GESTOR' || companyId === null || companyId === undefined) {
      return 'Somente o gestor de uma empresa pode publicar anúncios.';
    }
    const lote = this.data.lotsForCompany(companyId).find((item) => item.idLote === dados.idLote);
    if (!lote) return 'Selecione um lote da sua empresa.';
    const residuo = this.data.collection('wastes').find((item) => item.idResiduo === lote.idResiduo);
    if (!residuo?.ativo) return 'O resíduo deste lote está inativo.';

    const titulo = dados.titulo.trim();
    if (!titulo || titulo.length > 150) return 'O título deve ter de 1 a 150 caracteres.';
    if (!dados.descricao.trim()) return 'Informe a descrição do anúncio.';
    if (!Number.isFinite(dados.quantidadeOfertada) || dados.quantidadeOfertada <= 0) return 'Informe uma quantidade positiva.';

    const livre = this.data.quantidadeLivreParaAnunciar(lote.idLote);
    if (dados.quantidadeOfertada > livre) return `Quantidade acima do saldo livre do lote (${livre} ${residuo.unidadeMedida}).`;

    if (!MODALIDADES.includes(dados.modalidade)) return 'Modalidade inválida.';
    if (!Number.isFinite(dados.preco) || dados.preco < 0) return 'Informe um preço válido.';
    if (dados.modalidade === 'VENDA' && dados.preco <= 0) return 'Informe o preço da venda.';
    if (dados.modalidade === 'DOAÇÃO' && dados.preco !== 0) return 'Doação não pode ter preço.';

    const expiracao = dados.dataExpiracao || null;
    if (expiracao !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(expiracao) || expiracao < this.data.hojeLocal())) {
      return 'A data de expiração deve ser hoje ou futura.';
    }

    const novo: Anuncio = {
      idAnuncio: this.data.nextId('listings'),
      idLote: lote.idLote,
      titulo,
      descricao: dados.descricao.trim(),
      quantidadeOfertada: dados.quantidadeOfertada,
      preco: dados.preco,
      dataPublicacao: new Date().toISOString(),
      dataExpiracao: expiracao,
      status: 'ATIVO',
      modalidade: dados.modalidade,
    };
    this.data.save('listings', [...this.data.collection('listings'), novo]);
    return null;
  }

  /** ATIVO <-> PAUSADO; qualquer um -> ENCERRADO (final). */
  alterarStatus(idAnuncio: number, status: Anuncio['status']): string | null {
    const sessao = this.session.session();
    if (sessao?.cargo !== 'GESTOR') return 'Somente o gestor pode alterar anúncios.';
    const companyId = sessao.companyId;
    const anuncio = this.data.collection('listings').find((item) => item.idAnuncio === idAnuncio);
    if (!anuncio || companyId === null || companyId === undefined || this.data.companyForListing(anuncio)?.idEmpresa !== companyId) {
      return 'Anúncio não encontrado na sua empresa.';
    }
    if (anuncio.status === 'ENCERRADO') return 'Anúncio encerrado não pode ser reaberto.';
    this.data.save('listings', this.data.collection('listings').map((item) => item.idAnuncio === idAnuncio ? { ...item, status } : item));
    return null;
  }

  disponivel(idAnuncio: number): number {
    return this.data.disponivelNoAnuncio(idAnuncio);
  }
}
