import { Routes } from '@angular/router';

import { Anuncios } from './anuncios/anuncios';
import { DetalheAnuncio } from './detalhe-anuncio/detalhe-anuncio';
import { Marketplace } from './marketplace/marketplace';

import { sessionGuard } from '../shared/session.guard';

export const routesC: Routes = [

  {
    path: 'marketplace/anuncios/novo',
    component: Anuncios,
    canActivate: [sessionGuard],
    data: {
      roles: ['GESTOR', 'OPERADOR'],
      requerPermissaoAnuncio: true
    },
  },

  {
    path: 'marketplace/anuncio/:id',
    component: DetalheAnuncio,
  },

  {
    path: 'marketplace',
    component: Marketplace,
  },

];