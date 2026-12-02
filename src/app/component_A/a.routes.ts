//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes
// desenvolvidos pela pessoa A.

import { Routes } from '@angular/router';

import { Empresas } from './empresas/empresas';
import { Usuarios } from './usuarios/usuarios';
import { Login } from './login/login';

export const routesA: Routes = [
  {
    path: 'cadastro-empresa',
    component: Empresas,
  },

  {
    path: 'gestor/usuarios',
    component: Usuarios,
  },

  {
    path: 'login',
    component: Login,
  },
];
