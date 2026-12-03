export type StatusNegociacao = 'PENDENTE' | 'ACEITA' | 'RECUSADA' | 'CONCLUIDA' | 'CANCELADA';
export type FormaPagamento = 'PIX' | 'BOLETO' | 'CRÉDITO' | 'DÉBITO';

export interface Negociacao {
    id_negociacao: number;
    id_anuncio: number;
    id_empresa_solicitante: number;
    quantidade_solicitada: number;
    valor_negociado: number | null;
    data_solicitacao: string;
    // Nula enquanto a negociacao nao for concluida (o schema ainda exige NOT NULL: ajustar no banco).
    data_conclusao: string | null;
    forma_pagamento: FormaPagamento | null;
    status: StatusNegociacao;
}

export interface NegociacaoDetalhada extends Negociacao {
    titulo_anuncio: string;
    empresa_solicitante: string;
    empresa_anunciante: string;
    id_empresa_anunciante: number;
    unidade_medida: string;
}

/** Dados enviados pela empresa solicitante ao abrir uma negociacao. */
export interface NovaNegociacao {
    id_anuncio: number;
    quantidade_solicitada: number;
    valor_negociado: number | null;
    forma_pagamento: FormaPagamento | null;
}