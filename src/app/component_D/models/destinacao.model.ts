export interface Destinacao {
    id_destinacao: number;
    id_empresa_remetente: number;
    id_empresa_destinataria: number;
    tipo_destinacao: 'REUTILIZAÇÃO' | 'RECICLAGEM' | 'TRATAMENTO';
    data_destinacao: string;
}

export interface DestinacaoDetalhada extends Destinacao {
    empresa_remetente: string;
    empresa_destinataria: string;
    ids_negociacoes: number[];
}
