export interface Mensagem {
    id_mensagem: number;
    id_negociacao: number;
    id_usuario: number;
    mensagem: string;
    data_envio: string;
}

// Informações complementares que serão retornadas pela API.

export interface MensagemDetalhada extends Mensagem {
    nome_usuario: string;
}