import { Imagem } from './imagem.model';

export const CLASSIFICACOES_RESIDUO = ['PERIGOSO', 'NAO_PERIGOSO', 'NAO_CLASSIFICADO'] as const;
export type ClassificacaoResiduo = (typeof CLASSIFICACOES_RESIDUO)[number];

export const UNIDADES_RESIDUO = ['kg', 't', 'L', 'm3', 'unidade'] as const;
export type UnidadeResiduo = (typeof UNIDADES_RESIDUO)[number];

/** Campos da tabela residuos; imagens e lotes são relacionamentos separados. */
export interface Residuo {
  idResiduo: number;
  idUsuario: number;
  idLocalArmazenamento: number;
  nome: string;
  descricao: string;
  classificacao: ClassificacaoResiduo;
  unidadeMedida: UnidadeResiduo;
  dataCadastro: string;
  ativo: boolean;
  imagens?: Imagem[];
}

export type NovoResiduo = Pick<
  Residuo,
  'idLocalArmazenamento' | 'nome' | 'descricao' | 'classificacao' | 'unidadeMedida'
>;
