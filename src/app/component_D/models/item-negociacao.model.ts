export interface ItemNegociacao {
  id_item: number;
  id_negociacao: number;
  id_lote: number;
  quantidade: number;
  nome_residuo?: string;
}
