export interface UsuarioAutenticado {
    idUsuario: number;
    idEmpresa: number | null;
    nome: string;
    nomeEmpresa: string | null;
  
    cargo: 'ADMINISTRADOR' | 'GESTOR' | 'OPERADOR';
  }