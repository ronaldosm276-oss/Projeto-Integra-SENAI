import type { Unidade } from './unidade.model';

export const TIPOS_RESIDUO = [
  'Plástico',
  'Papel',
  'Metal',
  'Vidro',
  'Orgânico',
  'Eletrônico',
  'Outro',
] as const;

export type TipoResiduo = (typeof TIPOS_RESIDUO)[number];

export interface Residuo {
  id: number;
  nome: string;
  tipo: TipoResiduo;
  quantidade: number;
  unidade: Unidade;
  armazenamentoId: number | null; // local escolhido para armazenar (opcional)
  dataCadastro: string; // ISO
  loteId: number | null; // null = ainda não está em nenhum lote
}

export type NovoResiduo = Pick<
  Residuo,
  'nome' | 'tipo' | 'quantidade' | 'unidade' | 'armazenamentoId'
>;
