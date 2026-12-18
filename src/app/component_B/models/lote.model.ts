import { Residuo } from './residuo.model';

export const STATUS_REAPROVEITAMENTO = ['PENDENTE', 'ELEGIVEL', 'NAO_ELEGIVEL'] as const;
export type StatusReaproveitamento = (typeof STATUS_REAPROVEITAMENTO)[number];

/** Um lote do schema pertence a um único resíduo. */
export interface Lote {
  idLote: number;
  idResiduo: number;
  quantidadeInicial: number;
  dataGeracao: string;
  statusReaproveitamento: StatusReaproveitamento;
}

export type NovoLote = Omit<Lote, 'idLote'>;

export interface LoteDetalhado extends Lote {
  residuo?: Pick<Residuo, 'idResiduo' | 'nome' | 'classificacao' | 'unidadeMedida'>;
  idEmpresa: number;
  idLocalArmazenamento: number;
  nomeLocalArmazenamento: string;
  quantidadeLivre: number;
  possuiAnuncios: boolean;
  possuiNegociacoes: boolean;
}
