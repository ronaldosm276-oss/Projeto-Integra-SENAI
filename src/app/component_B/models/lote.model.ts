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
