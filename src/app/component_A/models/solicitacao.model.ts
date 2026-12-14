export type SituacaoEmpresa = 'PENDENTE' | 'APROVADA' | 'REPROVADA';

export interface GestorSolicitacao {
  idUsuario: number;
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cargo: string;
  ativo: boolean;
}

export interface Solicitacao {
  idEmpresa: number;
  razaoSocial: string;
  nomeFantasia: string | null;
  cnpj: string;
  email: string;
  telefone: string;
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  dataCadastro: string;
  situacao: SituacaoEmpresa;
  ativo: boolean;
  gestor: GestorSolicitacao | null;
}

export interface RespostaSolicitacao {
  mensagem: string;
  idEmpresa: number;
  situacao: SituacaoEmpresa;
  ativo?: boolean;
}
