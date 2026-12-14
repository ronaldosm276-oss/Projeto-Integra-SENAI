export interface PainelAdminDados {
  empresas: number;
  usuarios: number;
  anuncios: number;
  negociacoes: number;
}
export interface Indicador {
  titulo: string;
  valor: string;
  descricao: string;
  icone: string;
  cor: string;
}
export interface Atividade {
  titulo: string;
  descricao: string;
  data: string;
  icone: string;
}
export interface PainelGestorDados {
  indicadores: Indicador[];
  movimentacoes: { mes: string; quantidade: number }[];
  atividades: Atividade[];
}
