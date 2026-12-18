export interface UsuarioAutenticado {
  mensagem: string;
  token: string;
  idUsuario: number;
  idEmpresa: number | null;
  nome: string;
  email: string;
  cargo: 'ADMINISTRADOR' | 'GESTOR' | 'OPERADOR';
  podeAnunciar: boolean;
  expiracao: string;
}