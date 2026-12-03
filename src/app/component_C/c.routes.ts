import { Routes } from '@angular/router';
import { debugSessionGuard } from '../shared/session.guard';

export const routesC: Routes = [
  {
    path: 'marketplace/anuncios/novo',
    loadComponent: () => import('./anuncios/anuncios').then((module) => module.Anuncios),
    canActivate: [debugSessionGuard],
    data: { roles: ['GESTOR'] },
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
