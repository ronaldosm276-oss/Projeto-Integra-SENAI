export interface Empresa {
  idEmpresa?: number;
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
  ativo: boolean;
}

export type NovaEmpresa = Omit<Empresa, 'idEmpresa' | 'dataCadastro' | 'ativo'>;
