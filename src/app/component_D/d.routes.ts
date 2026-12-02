//############ COMENTÁRIO DE GUILHERME ############:
// Adicione neste array as rotas dos componentes desenvolvidos pela pessoa D.
// Essas rotas serão integradas automaticamente ao app.routes.ts.

import { Routes } from '@angular/router';
import { Negociacoes } from './negociacoes/negociacoes';
import { Destinacoes } from './destinacoes/destinacoes';
import { Detalhes } from './negociacoes/detalhes/detalhes';
import { Mensagens } from './mensagens/mensagens';

export const routesD: Routes = [

     {
        path: 'negociacoes',
        component: Negociacoes
    },

    {
        path: 'negociacoes/:id/mensagens',
        component: Mensagens
    },

    {
        path: 'negociacoes/:id',
        component: Detalhes
    },

    {
        path: 'destinacoes',
        component: Destinacoes
    },

];