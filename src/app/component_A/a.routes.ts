//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes desenvolvidos pela pessoa A.
// Essas rotas serão integradas automaticamente ao app.routes.ts.

import { Routes } from '@angular/router';
import { Empresas } from './empresas/empresas';

export const routesA: Routes = [

  {
    path: 'cadastro-empresa',
    component: Empresas
  }

];