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
  'idLote' | 'titulo' | 'descricao' | 'quantidadeOfertada' | 'preco' | 'dataExpiracao' | 'modalidade'
>;