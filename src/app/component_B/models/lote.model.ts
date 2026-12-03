export const STATUS_LOTE = ['Armazenado', 'Em transporte', 'Destinado'] as const;

export type StatusLote = (typeof STATUS_LOTE)[number];

export interface Lote {
  id: number;
  codigo: string; // ex.: LOTE-001
  armazenamentoId: number;
  status: StatusLote;
  pesoTotalKg: number; // soma dos resíduos medidos em massa (kg, t)
  volumeTotalL: number; // soma dos resíduos medidos em volume (L, m³)
  unidadesTotal: number; // soma dos resíduos contados em unidades
  dataCriacao: string; // ISO
}
