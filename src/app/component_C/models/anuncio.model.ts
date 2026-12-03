import { Empresa } from '../../component_A/models/empresa.model';
import { Residuo } from '../../component_B/models/residuo.model';
import { Lote } from '../../component_B/models/lote.model';

/** Campos escalares definidos pela entidade Anuncio do backend. */
export interface Anuncio {
  idAnuncio: number;
  idLote: number;
  titulo: string;
  descricao: string;
  quantidadeOfertada: number;
  preco: number;
  dataPublicacao: string;
  dataExpiracao: string | null;
  status: 'ATIVO' | 'PAUSADO' | 'ENCERRADO';
  modalidade: 'VENDA' | 'DOAÇÃO' | 'TROCA';
}

/** Dados informados pelo gestor ao publicar um anuncio. */
export type NovoAnuncio = Pick<
  Anuncio,
  | 'idLote'
  | 'titulo'
  | 'descricao'
  | 'quantidadeOfertada'
  | 'preco'
  | 'dataExpiracao'
  | 'modalidade'
>;

// Resposta pública da API com os dados relacionados necessários à tela.
export interface AnuncioDetalhado extends Anuncio {
  empresa?: Pick<Empresa, 'idEmpresa' | 'nomeFantasia' | 'razaoSocial' | 'cidade' | 'estado'>;
  residuo?: Pick<Residuo, 'idResiduo' | 'nome' | 'classificacao' | 'unidadeMedida'>;
  lote?: Pick<Lote, 'idLote'>;
  imagemUrl?: string | null;
  quantidadeDisponivel: number;
}
