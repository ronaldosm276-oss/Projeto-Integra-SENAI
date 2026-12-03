
import { Routes } from '@angular/router';

import { Anuncios } from './anuncios/anuncios';
import { DetalheAnuncio } from './detalhe-anuncio/detalhe-anuncio';
import { Marketplace } from './marketplace/marketplace';

import { debugSessionGuard } from '../shared/session.guard';

export const routesC: Routes = [

  {
    path: 'marketplace/anuncios/novo',
    component: Anuncios,
    canActivate: [debugSessionGuard],
    data: { roles: ['GESTOR'] }
  },

  {
    path: 'marketplace/anuncio/:id',
    component: DetalheAnuncio
  },

  {
    path: 'marketplace',
    component: Marketplace
  }

];
