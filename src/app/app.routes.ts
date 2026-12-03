import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./component_A/login/login').then((module) => module.Login),
  },
  { path: 'painel', pathMatch: 'full', redirectTo: 'gestor/painel' },
  { path: '', loadChildren: () => import('./component_A/a.routes').then((module) => module.routesA) },
  { path: '', loadChildren: () => import('./component_B/b.routes').then((module) => module.routesB) },
  { path: '', loadChildren: () => import('./component_C/c.routes').then((module) => module.routesC) },
  { path: '', loadChildren: () => import('./component_D/d.routes').then((module) => module.routesD) },
  { path: '404', loadComponent: () => import('./not-found').then((module) => module.NotFound) },
  { path: '**', redirectTo: '404' },
];
