// CARGOS DISPONÍVEIS NO SISTEMA

export type CargoUsuario = 'ADMINISTRADOR' | 'GESTOR' | 'OPERADOR';

// DADOS RETORNADOS PELO BACKEND

export interface Usuario {
  idUsuario: number;
  idEmpresa: number;
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cargo: CargoUsuario;
  dataCadastro: string;
  ativo: boolean;
  podeAnunciar: boolean;
}

// CADASTRO DE FUNCIONÁRIO

export interface UsuarioCadastro {
  nome: string;
  cpf: string;
  email: string;
  senha: string;
  telefone: string;
  podeAnunciar: boolean;
}

// ATUALIZAÇÃO DOS DADOS PESSOAIS

export interface UsuarioAtualizacao {
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
}

// ALTERAÇÃO DA PERMISSÃO DE ANÚNCIOS

export interface UsuarioPermissao {
  podeAnunciar: boolean;
}

// ATIVAÇÃO E DESATIVAÇÃO

export interface UsuarioStatus {
  ativo: boolean;
}
