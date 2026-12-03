export interface Armazenamento {
  idLocal: number;
  idEmpresa: number;
  nome: string;
  descricao: string;
  ativo: boolean;
}

export type NovoArmazenamento = Pick<Armazenamento, 'nome' | 'descricao'>;
