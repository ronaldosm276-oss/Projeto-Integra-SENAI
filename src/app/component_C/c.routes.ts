//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes desenvolvidos pela pessoa C.
// Essas rotas serão integradas automaticamente ao app.routes.ts.

import { Routes } from '@angular/router';

export const routesC: Routes = [
  {
    path: 'marketplace/anuncios/novo',
    loadComponent: () => import('./anuncios/anuncios').then((module) => module.Anuncios),
  },
  {
    path: 'marketplace/anuncio/:id',
    loadComponent: () => import('./detalhe-anuncio/detalhe-anuncio').then((module) => module.DetalheAnuncio),
  },
  {
    path: 'marketplace',
    loadComponent: () => import('./marketplace/marketplace').then((module) => module.Marketplace),
  },
];
