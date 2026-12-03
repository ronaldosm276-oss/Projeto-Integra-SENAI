import { Routes } from '@angular/router';
import { debugSessionGuard } from '../shared/session.guard';
import { Armazenamentos } from './armazenamentos/armazenamentos';
import { Lote } from './lote/lote';
import { Residuos } from './residuos/residuos';

export const routesB: Routes = [
  {
    path: 'gestao-residuos',
    canActivate: [debugSessionGuard],
    data: { roles: ['GESTOR', 'OPERADOR'] },
    children: [
      { path: '', redirectTo: 'residuos', pathMatch: 'full' },
      { path: 'residuos', component: Residuos, canActivate: [debugSessionGuard], data: { roles: ['GESTOR', 'OPERADOR'] } },
      { path: 'armazenamentos', component: Armazenamentos, canActivate: [debugSessionGuard], data: { roles: ['GESTOR', 'OPERADOR'] } },
      { path: 'lotes', component: Lote, canActivate: [debugSessionGuard], data: { roles: ['GESTOR'] } },
    ],
  },
];
