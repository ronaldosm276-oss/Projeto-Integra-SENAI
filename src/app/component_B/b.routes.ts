//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes desenvolvidos pela pessoa B.
// Essas rotas serão integradas automaticamente ao app.routes.ts.

import { Routes } from '@angular/router';

import { PaginaGestao } from './pagina-gestao/pagina-gestao';

export const routesB: Routes = [
  { path: 'gestao', component: PaginaGestao },
];
