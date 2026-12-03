import { Routes } from '@angular/router';
import { debugSessionGuard } from '../shared/session.guard';
import { Empresas } from './empresas/empresas';
import { Usuarios } from './usuarios/usuarios';
import { PainelGestor } from './painel-gestor/painel-gestor';

export const routesA: Routes = [
  { path: 'cadastro-empresa', component: Empresas, canActivate: [debugSessionGuard], data: { roles: ['ADMINISTRADOR'] } },
  { path: 'solicitar-empresa', component: Empresas },
  {
    path: 'gestor/painel',
    component: PainelGestor,
    canActivate: [debugSessionGuard],
    data: { roles: ['ADMINISTRADOR', 'GESTOR'] },
    children: [
      {
        path: 'usuarios',
        component: Usuarios,
        canActivate: [debugSessionGuard],
        data: { roles: ['ADMINISTRADOR', 'GESTOR'] },
      },
    ],
  },
  { path: 'gestor/usuarios', redirectTo: 'gestor/painel/usuarios', pathMatch: 'full' },
];
