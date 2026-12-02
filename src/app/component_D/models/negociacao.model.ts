export interface Negociacao {
    id_negociacao: number;
    id_anuncio: number;
    id_empresa_solicitante: number;
    quantidade_solicitada: number;
    valor_negociado: number | null;
    data_solicitacao: string;
    data_conclusao: string | null;
    forma_pagamento: string | null;
    status: string;
}

export interface NegociacaoDetalhada extends Negociacao {
    titulo_anuncio: string;
    empresa_solicitante: string;
    empresa_anunciante: string;
    id_empresa_anunciante: number;
    unidade_medida: string;
}