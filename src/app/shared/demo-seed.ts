import type { DemoDataset, DemoImage } from './demo-data.service';

/**
 * DADOS FALSOS DA DEMONSTRACAO. Remover na integracao com o backend.
 * Lista completa em docs/DADOS_FALSOS.txt.
 */

const placeholder = (rotulo: string, cor: string): string =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="${cor}"/><text x="320" y="190" font-family="Arial, sans-serif" font-size="34" fill="#ffffff" text-anchor="middle">${rotulo}</text></svg>`,
  );

export const DEMO_IMAGE_PREVIEWS: Record<number, string> = {
  1: placeholder('Aparas de PEAD', '#2e7d32'),
  2: placeholder('Papelão ondulado', '#8d6e63'),
  3: placeholder('Cavacos de aço', '#546e7a'),
  4: placeholder('Óleo usado', '#6d4c41'),
  5: placeholder('Aparas de papel', '#78909c'),
  6: placeholder('Serragem', '#a1887f'),
  7: placeholder('Paletes de madeira', '#795548'),
};

const imagem = (idImagem: number, idResiduo: number, dataUpload: string): DemoImage => ({
  idImagem,
  idResiduo,
  idLote: null,
  caminhoRelativo: `/demo/seed/images/${idImagem}`,
  nomeOriginal: `residuo-${idResiduo}.svg`,
  tipoConteudo: 'image/svg+xml',
  tamanhoBytes: 1400,
  ordem: 0,
  dataUpload,
});

export const INITIAL_DATA: DemoDataset = {
  companyRequests: [],
  companies: [
    { idEmpresa: 1, razaoSocial: 'EcoVerde Reciclagem Ltda.', nomeFantasia: 'EcoVerde', cnpj: '11222333000181', email: 'contato@ecoverde.demo', telefone: '11999990001', cep: '01001000', logradouro: 'Rua das Palmeiras', numero: '120', bairro: 'Centro', cidade: 'São Paulo', estado: 'SP', dataCadastro: '2026-10-01', ativo: true },
    { idEmpresa: 2, razaoSocial: 'MetalNorte Indústria S.A.', nomeFantasia: 'MetalNorte', cnpj: '11444777000161', email: 'contato@metalnorte.demo', telefone: '31999990002', cep: '30110000', logradouro: 'Av. Industrial', numero: '800', bairro: 'Distrito Industrial', cidade: 'Belo Horizonte', estado: 'MG', dataCadastro: '2026-10-02', ativo: true },
    { idEmpresa: 3, razaoSocial: 'Madeira Circular Comércio Ltda.', nomeFantasia: 'Madeira Circular', cnpj: '00000000000191', email: 'contato@madeiracircular.demo', telefone: '41999990003', cep: '80010000', logradouro: 'Rua das Araucárias', numero: '45', bairro: 'Rebouças', cidade: 'Curitiba', estado: 'PR', dataCadastro: '2026-10-03', ativo: true },
  ],
  users: [
    { idUsuario: 1, idEmpresa: 1, nome: 'Ana Costa', cpf: '52998224725', email: 'ana@ecoverde.demo', telefone: '11988880001', cargo: 'GESTOR', ativo: true, dataCadastro: '2026-10-01' },
    { idUsuario: 2, idEmpresa: 1, nome: 'Rafael Lima', cpf: '11144477735', email: 'rafael@ecoverde.demo', telefone: '11988880002', cargo: 'OPERADOR', ativo: true, dataCadastro: '2026-10-03' },
    { idUsuario: 3, idEmpresa: 2, nome: 'Beatriz Souza', cpf: '39053344705', email: 'beatriz@metalnorte.demo', telefone: '31988880003', cargo: 'GESTOR', ativo: true, dataCadastro: '2026-10-04' },
    { idUsuario: 4, idEmpresa: 2, nome: 'Caio Mendes', cpf: '16899535009', email: 'caio@metalnorte.demo', telefone: '31988880004', cargo: 'OPERADOR', ativo: true, dataCadastro: '2026-10-05' },
    { idUsuario: 5, idEmpresa: 3, nome: 'Lia Martins', cpf: '71428793860', email: 'lia@madeiracircular.demo', telefone: '41988880005', cargo: 'GESTOR', ativo: true, dataCadastro: '2026-10-06' },
    { idUsuario: 6, idEmpresa: 3, nome: 'Pedro Alves', cpf: '12345678909', email: 'pedro@madeiracircular.demo', telefone: '41988880006', cargo: 'OPERADOR', ativo: true, dataCadastro: '2026-10-07' },
    { idUsuario: 99, idEmpresa: 1, nome: 'Admin ResiControl', cpf: '98765432100', email: 'admin@resicontrol.demo', telefone: '11988889999', cargo: 'ADMINISTRADOR', ativo: true, dataCadastro: '2026-10-01' },
  ],
  storage: [
    { idLocal: 1, idEmpresa: 1, nome: 'Galpão de triagem', descricao: 'Armazenamento de materiais triados.', ativo: true },
    { idLocal: 2, idEmpresa: 1, nome: 'Área de plásticos', descricao: 'Área destinada a resíduos plásticos.', ativo: true },
    { idLocal: 3, idEmpresa: 2, nome: 'Pátio metálico', descricao: 'Armazenamento de resíduos metálicos.', ativo: true },
    { idLocal: 4, idEmpresa: 2, nome: 'Depósito de papel', descricao: 'Armazenamento de resíduos de papel.', ativo: true },
    { idLocal: 5, idEmpresa: 3, nome: 'Pátio de madeira', descricao: 'Armazenamento de resíduos de madeira.', ativo: true },
  ],
  wastes: [
    { idResiduo: 1, idUsuario: 2, idLocalArmazenamento: 2, nome: 'Aparas de PEAD', descricao: 'Aparas de polietileno de alta densidade, limpas e secas.', classificacao: 'NAO_PERIGOSO', unidadeMedida: 'kg', dataCadastro: '2026-10-10T09:00:00', ativo: true },
    { idResiduo: 2, idUsuario: 2, idLocalArmazenamento: 1, nome: 'Papelão ondulado', descricao: 'Papelão ondulado prensado em fardos.', classificacao: 'NAO_PERIGOSO', unidadeMedida: 'kg', dataCadastro: '2026-11-12T09:00:00', ativo: true },
    { idResiduo: 3, idUsuario: 4, idLocalArmazenamento: 3, nome: 'Cavacos de aço', descricao: 'Cavacos de aço carbono do processo de usinagem.', classificacao: 'NAO_PERIGOSO', unidadeMedida: 'kg', dataCadastro: '2026-11-05T09:00:00', ativo: true },
    { idResiduo: 4, idUsuario: 4, idLocalArmazenamento: 3, nome: 'Óleo lubrificante usado', descricao: 'Óleo lubrificante usado, armazenado em tambores.', classificacao: 'PERIGOSO', unidadeMedida: 'L', dataCadastro: '2026-11-15T09:00:00', ativo: true },
    { idResiduo: 5, idUsuario: 4, idLocalArmazenamento: 4, nome: 'Aparas de papel branco', descricao: 'Aparas de papel branco de escritório.', classificacao: 'NAO_PERIGOSO', unidadeMedida: 'kg', dataCadastro: '2026-11-08T09:00:00', ativo: true },
    { idResiduo: 6, idUsuario: 6, idLocalArmazenamento: 5, nome: 'Serragem', descricao: 'Serragem de madeira sem tratamento químico.', classificacao: 'NAO_PERIGOSO', unidadeMedida: 'kg', dataCadastro: '2026-11-20T09:00:00', ativo: true },
    { idResiduo: 7, idUsuario: 6, idLocalArmazenamento: 5, nome: 'Paletes de madeira', descricao: 'Paletes PBR em bom estado de conservação.', classificacao: 'NAO_PERIGOSO', unidadeMedida: 'unidade', dataCadastro: '2026-11-22T09:00:00', ativo: true },
  ],
  images: [
    imagem(1, 1, '2026-10-10T09:05:00'),
    imagem(2, 2, '2026-11-12T09:05:00'),
    imagem(3, 3, '2026-11-05T09:05:00'),
    imagem(4, 4, '2026-11-15T09:05:00'),
    imagem(5, 5, '2026-11-08T09:05:00'),
    imagem(6, 6, '2026-11-20T09:05:00'),
    imagem(7, 7, '2026-11-22T09:05:00'),
  ],
  batches: [
    { idLote: 1, idResiduo: 1, quantidadeInicial: 1200, dataGeracao: '2026-10-10', statusReaproveitamento: 'ELEGIVEL' },
    { idLote: 2, idResiduo: 2, quantidadeInicial: 800, dataGeracao: '2026-11-12', statusReaproveitamento: 'ELEGIVEL' },
    { idLote: 3, idResiduo: 3, quantidadeInicial: 3000, dataGeracao: '2026-11-05', statusReaproveitamento: 'ELEGIVEL' },
    { idLote: 4, idResiduo: 4, quantidadeInicial: 200, dataGeracao: '2026-11-15', statusReaproveitamento: 'PENDENTE' },
    { idLote: 5, idResiduo: 5, quantidadeInicial: 500, dataGeracao: '2026-11-08', statusReaproveitamento: 'ELEGIVEL' },
    { idLote: 6, idResiduo: 6, quantidadeInicial: 900, dataGeracao: '2026-11-20', statusReaproveitamento: 'ELEGIVEL' },
    { idLote: 7, idResiduo: 7, quantidadeInicial: 60, dataGeracao: '2026-11-22', statusReaproveitamento: 'ELEGIVEL' },
  ],
  listings: [
    { idAnuncio: 1, idLote: 1, titulo: 'Aparas de PEAD limpas', descricao: 'Aparas de PEAD limpas e secas, ideais para reciclagem.', quantidadeOfertada: 600, preco: 1800, dataPublicacao: '2026-11-25T10:00:00', dataExpiracao: '2027-01-31', status: 'ATIVO', modalidade: 'VENDA' },
    { idAnuncio: 2, idLote: 3, titulo: 'Cavacos de aço carbono', descricao: 'Cavacos de aço carbono sem contaminação de óleo.', quantidadeOfertada: 1500, preco: 4500, dataPublicacao: '2026-11-26T10:00:00', dataExpiracao: '2027-02-15', status: 'ATIVO', modalidade: 'VENDA' },
    { idAnuncio: 3, idLote: 6, titulo: 'Serragem para compostagem', descricao: 'Serragem de madeira sem tratamento, disponível para doação.', quantidadeOfertada: 500, preco: 0, dataPublicacao: '2026-11-28T10:00:00', dataExpiracao: null, status: 'ATIVO', modalidade: 'DOAÇÃO' },
    { idAnuncio: 4, idLote: 7, titulo: 'Paletes PBR em bom estado', descricao: 'Paletes PBR para troca por material de embalagem.', quantidadeOfertada: 30, preco: 0, dataPublicacao: '2026-11-29T10:00:00', dataExpiracao: '2027-01-15', status: 'ATIVO', modalidade: 'TROCA' },
    { idAnuncio: 5, idLote: 2, titulo: 'Papelão ondulado prensado', descricao: 'Fardos de papelão ondulado. Anúncio expirado (exemplo).', quantidadeOfertada: 400, preco: 600, dataPublicacao: '2026-11-20T10:00:00', dataExpiracao: '2026-11-30', status: 'ATIVO', modalidade: 'VENDA' },
    { idAnuncio: 6, idLote: 5, titulo: 'Aparas de papel branco', descricao: 'Aparas de papel branco. Anúncio pausado (exemplo).', quantidadeOfertada: 250, preco: 300, dataPublicacao: '2026-11-10T10:00:00', dataExpiracao: null, status: 'PAUSADO', modalidade: 'VENDA' },
    { idAnuncio: 7, idLote: 1, titulo: 'Aparas de PEAD (lote anterior)', descricao: 'Anúncio encerrado (exemplo).', quantidadeOfertada: 200, preco: 500, dataPublicacao: '2026-10-20T10:00:00', dataExpiracao: '2026-11-20', status: 'ENCERRADO', modalidade: 'VENDA' },
  ],
  negotiations: [
    { id_negociacao: 1, id_anuncio: 2, id_empresa_solicitante: 1, quantidade_solicitada: 500, valor_negociado: 1500, data_solicitacao: '2026-12-01T10:00:00', data_conclusao: null, forma_pagamento: null, status: 'PENDENTE' },
    { id_negociacao: 2, id_anuncio: 3, id_empresa_solicitante: 1, quantidade_solicitada: 200, valor_negociado: 0, data_solicitacao: '2026-11-30T09:00:00', data_conclusao: null, forma_pagamento: null, status: 'ACEITA' },
    { id_negociacao: 3, id_anuncio: 1, id_empresa_solicitante: 2, quantidade_solicitada: 300, valor_negociado: 900, data_solicitacao: '2026-11-26T15:00:00', data_conclusao: '2026-11-29T17:30:00', forma_pagamento: 'PIX', status: 'CONCLUIDA' },
    { id_negociacao: 4, id_anuncio: 4, id_empresa_solicitante: 2, quantidade_solicitada: 10, valor_negociado: 0, data_solicitacao: '2026-11-30T11:00:00', data_conclusao: null, forma_pagamento: null, status: 'RECUSADA' },
    { id_negociacao: 5, id_anuncio: 1, id_empresa_solicitante: 3, quantidade_solicitada: 100, valor_negociado: 300, data_solicitacao: '2026-11-27T14:00:00', data_conclusao: null, forma_pagamento: null, status: 'CANCELADA' },
  ],
  negotiationItems: [
    { id_item: 1, id_negociacao: 1, id_lote: 3, quantidade: 500 },
    { id_item: 2, id_negociacao: 2, id_lote: 6, quantidade: 200 },
    { id_item: 3, id_negociacao: 3, id_lote: 1, quantidade: 300 },
    { id_item: 4, id_negociacao: 4, id_lote: 7, quantidade: 10 },
    { id_item: 5, id_negociacao: 5, id_lote: 1, quantidade: 100 },
  ],
  messages: [
    { id_mensagem: 1, id_negociacao: 1, id_usuario: 1, mensagem: 'Olá, temos interesse nos 500 kg de cavacos. Aceitam R$ 1.500?', data_envio: '2026-12-01T10:15:00' },
    { id_mensagem: 2, id_negociacao: 1, id_usuario: 3, mensagem: 'Bom dia! Podemos negociar, preciso confirmar o frete.', data_envio: '2026-12-01T11:02:00' },
    { id_mensagem: 3, id_negociacao: 2, id_usuario: 1, mensagem: 'Podemos retirar a serragem na próxima semana.', data_envio: '2026-11-30T09:20:00' },
    { id_mensagem: 4, id_negociacao: 2, id_usuario: 5, mensagem: 'Combinado, retirada liberada de segunda a sexta.', data_envio: '2026-11-30T10:05:00' },
    { id_mensagem: 5, id_negociacao: 3, id_usuario: 3, mensagem: 'Pagamento via PIX enviado.', data_envio: '2026-11-29T16:40:00' },
    { id_mensagem: 6, id_negociacao: 3, id_usuario: 1, mensagem: 'Recebido, obrigada! Retirada confirmada.', data_envio: '2026-11-29T17:10:00' },
  ],
  destinations: [
    { id_destinacao: 1, id_empresa_remetente: 1, id_empresa_destinataria: 2, tipo_destinacao: 'RECICLAGEM', data_destinacao: '2026-11-30T14:00:00' },
  ],
  destinationNegotiations: [
    { id_destinacao: 1, id_negociacao: 3 },
  ],
};
