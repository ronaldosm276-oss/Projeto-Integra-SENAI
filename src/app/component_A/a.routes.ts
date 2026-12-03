import { Routes } from '@angular/router';
import { debugSessionGuard } from '../shared/session.guard';
//import { Assinaturas } from './assinaturas/assinaturas';
import { Empresas } from './empresas/empresas';
//import { PainelAdmin } from './painel-admin/painel-admin';
import { PainelGestor } from './painel-gestor/painel-gestor';
import { Usuarios } from './usuarios/usuarios';

export const routesA: Routes = [
  { path: 'cadastro-empresa', pathMatch: 'full', redirectTo: 'admin/empresas' },
  { path: 'gestor/painel/usuarios', pathMatch: 'full', redirectTo: 'gestor/usuarios' },
  {
    path: 'admin',
    canActivate: [debugSessionGuard],
    data: { roles: ['ADMINISTRADOR'] },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'painel' },
     // { path: 'painel', component: PainelAdmin },
      { path: 'empresas', component: Empresas },
      { path: 'usuarios', component: Usuarios },
     // { path: 'assinaturas', component: Assinaturas },
    ],
  },
  {
    path: 'gestor',
    canActivate: [debugSessionGuard],
    data: { roles: ['GESTOR'] },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'painel' },
      { path: 'painel', component: PainelGestor },
      { path: 'usuarios', component: Usuarios },
    ],
  },
  { path: 'solicitar-empresa', component: Empresas },
];
