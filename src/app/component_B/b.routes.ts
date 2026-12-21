import { Routes } from '@angular/router';

import { sessionGuard } from '../shared/session.guard';

import { Armazenamentos } from './armazenamentos/armazenamentos';
import { Lote } from './lote/lote';
import { Residuos } from './residuos/residuos';
import { PainelOperador } from './painel-operador/painel-operador';

export const routesB: Routes = [
  {
    path: 'operador/painel',
    component: PainelOperador,
    canActivate: [sessionGuard],
    data: { roles: ['OPERADOR'] },
  },
  {
    path: 'gestao-residuos',
    canActivate: [sessionGuard],
    data: { roles: ['GESTOR', 'OPERADOR'] },
    children: [
      {
        path: '',
        redirectTo: 'residuos',
        pathMatch: 'full',
      },
      {
        path: 'residuos',
        component: Residuos,
        canActivate: [sessionGuard],
        data: { roles: ['GESTOR', 'OPERADOR'] },
      },
      {
        path: 'armazenamentos',
        component: Armazenamentos,
        canActivate: [sessionGuard],
        data: { roles: ['GESTOR', 'OPERADOR'] },
      },
      {
        path: 'lotes',
        component: Lote,
        canActivate: [sessionGuard],
        data: { roles: ['GESTOR', 'OPERADOR'] },      },
    ],
  },
];
