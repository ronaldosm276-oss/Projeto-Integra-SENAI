//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes desenvolvidos pela pessoa B.
// Essas rotas serão integradas automaticamente ao app.routes.ts.

import { Routes } from '@angular/router';

import { Armazenamentos } from './armazenamentos/armazenamentos';
import { Lote } from './lote/lote';
import { PaginaGestao } from './pagina-gestao/pagina-gestao';
import { Residuos } from './residuos/residuos';

export const routesB: Routes = [
  {
    // página pai: título, cartões de resumo, abas e aviso
    path: 'gestao-residuos',
    component: PaginaGestao,
    children: [
      // abrir /gestao-residuos leva para a primeira aba
      { path: '', redirectTo: 'residuos', pathMatch: 'full' },

      // uma rota para cada aba (aparecem dentro do <router-outlet /> da página pai)
      { path: 'residuos', component: Residuos },
      { path: 'armazenamentos', component: Armazenamentos },
      { path: 'lotes', component: Lote },
    ],
  },
];
