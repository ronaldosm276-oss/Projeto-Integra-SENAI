export interface Armazenamento {
  idLocal: number;
  idEmpresa: number;
  nome: string;
  descricao: string;
  ativo: boolean;
  quantidadeResiduos?: number;
}

export type NovoArmazenamento = Pick<Armazenamento, 'nome' | 'descricao'>;
