import { Routes } from '@angular/router';
import { sessionGuard } from '../shared/session.guard';
import { Destinacoes } from './destinacoes/destinacoes';
import { Mensagens } from './mensagens/mensagens';
import { Detalhes } from './negociacoes/detalhes/detalhes';
import { Negociacoes } from './negociacoes/negociacoes';

const managerOnly = ['GESTOR'];

export const routesD: Routes = [
  {
    path: 'negociacoes',
    component: Negociacoes,
    canActivate: [sessionGuard],
    data: { roles: managerOnly },
  },
  {
    path: 'negociacoes/:id/mensagens',
    component: Mensagens,
    canActivate: [sessionGuard],
    data: { roles: managerOnly },
  },
  {
    path: 'negociacoes/:id',
    component: Detalhes,
    canActivate: [sessionGuard],
    data: { roles: managerOnly },
  },
  {
    path: 'destinacoes',
    component: Destinacoes,
    canActivate: [sessionGuard],
    data: { roles: managerOnly },
  },
];
