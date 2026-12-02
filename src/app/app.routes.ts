import { Routes } from '@angular/router';
import { routesC } from './component_C/c.routes';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'marketplace' },
  ...routesC,
  { path: '**', redirectTo: 'marketplace' },
];
