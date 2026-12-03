export interface Usuario {
  idUsuario?: number;
  idEmpresa?: number;
  nome: string;
  cpf: string;
  email: string;
  senha?: string;
  telefone: string;
  cargo: string;
  dataCadastro?: string;
  ativo: boolean;
}

export interface UsuarioCadastro {
  nome: string;
  cpf: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  telefone: string;
  cargo: string;
}
