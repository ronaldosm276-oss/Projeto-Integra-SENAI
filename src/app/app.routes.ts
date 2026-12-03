import { Routes } from '@angular/router';
import { routesA } from './component_A/a.routes';
import { routesB } from './component_B/b.routes';
import { routesC } from './component_C/c.routes';
import { routesD } from './component_D/d.routes';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'marketplace' },
  ...routesA,
  ...routesB,
  ...routesC,
  ...routesD,
  { path: '**', redirectTo: 'marketplace' },
];
