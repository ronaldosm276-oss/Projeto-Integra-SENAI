import { Routes } from '@angular/router';

import { NotFound } from './not-found';

import { routesA } from './component_A/a.routes';
import { routesB } from './component_B/b.routes';
import { routesC } from './component_C/c.routes';
import { routesD } from './component_D/d.routes';

export const routes: Routes = [

  // Página inicial
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Compatibilidade com o painel administrativo
  {
    path: 'admin/painel',
    redirectTo: 'admin/solicitacoes',
    pathMatch: 'full'
  },

  // Compatibilidade com o painel do gestor
  {
    path: 'painel',
    redirectTo: 'gestor/painel',
    pathMatch: 'full'
  },

  // Rotas dos integrantes
  ...routesA,

  ...routesB,

  ...routesC,

  ...routesD,

  // Página não encontrada
  {
    path: '404',
    component: NotFound
  },

  {
    path: '**',
    redirectTo: '404'
  },

];