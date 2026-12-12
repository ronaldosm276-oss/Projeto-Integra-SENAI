//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes
// desenvolvidos pela pessoa A.

import { Routes } from '@angular/router';

import { Empresas } from './empresas/empresas';
import { Usuarios } from './usuarios/usuarios';
import { Login } from './login/login';
import { PainelGestor } from './painel-gestor/painel-gestor';
import { PainelAdmin } from './painel-admin/painel-admin';

export const routesA: Routes = [
  // Cadastro de empresas
  {
    path: 'cadastro-empresa',
    component: Empresas,
  },

  // Login
  {
    path: 'login',
    component: Login,
  },

  // Painel administrativo
  {
    path: 'admin/solicitacoes',
    component: PainelAdmin,
  },

  // Painel do gestor
  {
    path: 'gestor/painel',
    component: PainelGestor,

    children: [
      {
        path: 'usuarios',
        component: Usuarios,
      },
    ],
  },

  // Compatibilidade com a rota anterior
  {
    path: 'gestor/usuarios',
    redirectTo: 'gestor/painel/usuarios',
    pathMatch: 'full',
  },
];
