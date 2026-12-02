//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes desenvolvidos pela pessoa D.
// Essas rotas serão integradas automaticamente ao app.routes.ts.

import { Routes } from '@angular/router';
import { Negociacoes } from './negociacoes/negociacoes';

export const routesD: Routes = [

     {
        path: 'negociacoes',
        component: Negociacoes
    }
];