//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes
// desenvolvidos pela pessoa A.

import { Routes } from '@angular/router';

import { Empresas } from './empresas/empresas';
import { Usuarios } from './usuarios/usuarios';
import { Login } from './login/login';
import { PainelGestor } from './painel-gestor/painel-gestor';
import { PainelAdmin } from './painel-admin/painel-admin';

import { sessionGuard } from '../shared/session.guard';

export const routesA: Routes = [

  // Cadastro de empresas - acesso público
  {
    path: 'cadastro-empresa',
    component: Empresas,
  },

  // Login - acesso público
  {
    path: 'login',
    component: Login,
  },

  // Painel administrativo
  {
    path: 'admin/solicitacoes',
    component: PainelAdmin,
    canActivate: [sessionGuard],
    data: {
      roles: ['ADMINISTRADOR']
    },
  },

  // Painel do gestor
  {
    path: 'gestor/painel',
    component: PainelGestor,
    canActivate: [sessionGuard],
    data: {
      roles: ['GESTOR']
    },

    children: [
      {
        path: 'usuarios',
        component: Usuarios,
        canActivate: [sessionGuard],
        data: {
          roles: ['GESTOR']
        },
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