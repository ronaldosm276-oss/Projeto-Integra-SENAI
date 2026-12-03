
import { Routes } from '@angular/router';

import { Login } from './component_A/login/login';
import { NotFound } from './not-found';

import { routesA } from './component_A/a.routes';
import { routesB } from './component_B/b.routes';
import { routesC } from './component_C/c.routes';
import { routesD } from './component_D/d.routes';

export const routes: Routes = [

  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: Login },

  { path: 'painel', redirectTo: 'gestor/painel', pathMatch: 'full' },

  ...routesA,

  ...routesB,

  ...routesC,

  ...routesD,

  { path: '404', component: NotFound },

  { path: '**', redirectTo: '404' }

];
