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
  status: string;
  modalidade: string;
}
