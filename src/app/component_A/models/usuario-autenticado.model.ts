export interface UsuarioAutenticado {
  mensagem: string;
  token: string;
  idUsuario: number;
  idEmpresa: number;
  nome: string;
  email: string;
  cargo: 'ADMINISTRADOR' | 'GESTOR' | 'OPERADOR';
  podeAnunciar: boolean;
  expiracao: string;
}