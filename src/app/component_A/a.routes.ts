import { Routes } from '@angular/router';
import { debugSessionGuard } from '../shared/session.guard';
import { Assinaturas } from './assinaturas/assinaturas';
import { Empresas } from './empresas/empresas';
import { EmpresasAdmin } from './empresas-admin/empresas-admin';
import { PainelAdmin } from './painel-admin/painel-admin';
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
      { path: 'painel', component: PainelAdmin },
      { path: 'assinaturas', component: Assinaturas },
      { path: 'empresas/nova', component: Empresas },
      { path: 'empresas', component: EmpresasAdmin },
      { path: 'usuarios', component: Usuarios },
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
