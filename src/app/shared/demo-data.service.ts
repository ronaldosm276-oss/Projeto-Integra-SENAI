import { Injectable, signal } from '@angular/core';
import type { Empresa } from '../component_A/models/empresa.model';
import type { Usuario } from '../component_A/models/usuario.model';
import type { Armazenamento } from '../component_B/models/armazenamento.model';
import type { Lote } from '../component_B/models/lote.model';
import type { Residuo } from '../component_B/models/residuo.model';
import type { Anuncio } from '../component_C/models/anuncio.model';
import type { Destinacao } from '../component_D/models/destinacao.model';
import type { Mensagem } from '../component_D/models/mensagem.model';
import type { Negociacao } from '../component_D/models/negociacao.model';
import type { ItemNegociacao } from '../component_D/models/item-negociacao.model';

export type DemoRole = 'ADMINISTRADOR' | 'GESTOR' | 'OPERADOR';

export interface DemoSession {
  userId: number;
  companyId: number | null;
  name: string;
  companyName: string | null;
  cargo: DemoRole;
  scope: 'global' | 'company';
}

export interface DemoCompany extends Empresa { idEmpresa: number; ativo: boolean; }
export type DemoUser = Omit<Usuario, 'idEmpresa' | 'cargo' | 'senha'> & {
  idUsuario: number; idEmpresa: number; cargo: DemoRole; ativo: boolean;
};
export type DemoStorage = Armazenamento;
export type DemoWaste = Residuo;
export interface DemoImage {
  idImagem: number; idResiduo: number | null; idLote: number | null;
  caminhoRelativo: string; nomeOriginal: string | null; tipoConteudo: string;
  tamanhoBytes: number; ordem: number; dataUpload: string;
}
export type DemoBatch = Lote;
export type DemoListing = Anuncio;
export type DemoNegotiation = Negociacao;
export type DemoNegotiationItem = ItemNegociacao;
export type DemoMessage = Mensagem;
export type DemoDestination = Destinacao;
export interface DemoDestinationNegotiation { id_destinacao: number; id_negociacao: number; }

export interface DemoDataset {
  companies: DemoCompany[];
  users: DemoUser[];
  storage: DemoStorage[];
  wastes: DemoWaste[];
  images: DemoImage[];
  batches: DemoBatch[];
  listings: DemoListing[];
  negotiations: DemoNegotiation[];
  negotiationItems: DemoNegotiationItem[];
  messages: DemoMessage[];
  destinations: DemoDestination[];
  destinationNegotiations: DemoDestinationNegotiation[];
}

export const DEMO_STORAGE_KEYS: Record<keyof DemoDataset, string> = {
  companies: 'resicontrol_demo_companies',
  users: 'resicontrol_demo_users',
  storage: 'resicontrol_demo_storage',
  wastes: 'resicontrol_demo_wastes',
  images: 'resicontrol_demo_images',
  batches: 'resicontrol_demo_batches',
  listings: 'resicontrol_demo_listings',
  negotiations: 'resicontrol_demo_negotiations',
  negotiationItems: 'resicontrol_demo_negotiation_items',
  messages: 'resicontrol_demo_messages',
  destinations: 'resicontrol_demo_destinations',
  destinationNegotiations: 'resicontrol_demo_destination_negotiations',
};

const PREVIEW_CACHE_KEY = 'resicontrol_demo_image_previews';
const SEED_VERSION_KEY = 'resicontrol_demo_seed_version';
const DEMO_SEED_VERSION = '2';

const INITIAL_DATA: DemoDataset = {
  companies: [
    { idEmpresa: 1, razaoSocial: 'EcoVerde Reciclagem Ltda.', nomeFantasia: 'EcoVerde', cnpj: '12345678000190', email: 'contato@ecoverde.demo', telefone: '11999990001', cep: '01001000', logradouro: 'Rua das Palmeiras', numero: '120', bairro: 'Centro', cidade: 'São Paulo', estado: 'SP', dataCadastro: '2026-10-01', ativo: true },
    { idEmpresa: 2, razaoSocial: 'MetalNorte Indústria S.A.', nomeFantasia: 'MetalNorte', cnpj: '23456789000101', email: 'contato@metalnorte.demo', telefone: '31999990002', cep: '30110000', logradouro: 'Av. Industrial', numero: '800', bairro: 'Distrito Industrial', cidade: 'Belo Horizonte', estado: 'MG', dataCadastro: '2026-10-02', ativo: true },
    { idEmpresa: 3, razaoSocial: 'Madeira Circular Comércio Ltda.', nomeFantasia: 'Madeira Circular', cnpj: '34567890000112', email: 'contato@madeiracircular.demo', telefone: '41999990003', cep: '80010000', logradouro: 'Rua das Araucárias', numero: '45', bairro: 'Rebouças', cidade: 'Curitiba', estado: 'PR', dataCadastro: '2026-10-03', ativo: true },
  ],
  users: [
    { idUsuario: 1, idEmpresa: 1, nome: 'Ana Costa', cpf: '11111111111', email: 'ana@ecoverde.demo', telefone: '11988880001', cargo: 'GESTOR', ativo: true, dataCadastro: '2026-10-01' },
    { idUsuario: 2, idEmpresa: 1, nome: 'Rafael Lima', cpf: '22222222222', email: 'rafael@ecoverde.demo', telefone: '11988880002', cargo: 'OPERADOR', ativo: true, dataCadastro: '2026-10-03' },
    { idUsuario: 3, idEmpresa: 2, nome: 'Beatriz Souza', cpf: '33333333333', email: 'beatriz@metalnorte.demo', telefone: '31988880003', cargo: 'GESTOR', ativo: true, dataCadastro: '2026-10-04' },
    { idUsuario: 4, idEmpresa: 2, nome: 'Caio Mendes', cpf: '44444444444', email: 'caio@metalnorte.demo', telefone: '31988880004', cargo: 'OPERADOR', ativo: true, dataCadastro: '2026-10-05' },
    { idUsuario: 5, idEmpresa: 3, nome: 'Lia Martins', cpf: '55555555555', email: 'lia@madeiracircular.demo', telefone: '41988880005', cargo: 'GESTOR', ativo: true, dataCadastro: '2026-10-06' },
    { idUsuario: 6, idEmpresa: 3, nome: 'Pedro Alves', cpf: '66666666666', email: 'pedro@madeiracircular.demo', telefone: '41988880006', cargo: 'OPERADOR', ativo: true, dataCadastro: '2026-10-07' },
    { idUsuario: 99, idEmpresa: 1, nome: 'Admin ResiControl', cpf: '99999999999', email: 'admin@resicontrol.demo', telefone: '11988889999', cargo: 'ADMINISTRADOR', ativo: true, dataCadastro: '2026-10-01' },
  ],
  storage: [
    { idLocal: 1, idEmpresa: 1, nome: 'Galpão de triagem', descricao: 'Armazenamento de materiais triados.', ativo: true },
    { idLocal: 2, idEmpresa: 1, nome: 'Área de plásticos', descricao: 'Área destinada a resíduos plásticos.', ativo: true },
    { idLocal: 3, idEmpresa: 2, nome: 'Pátio metálico', descricao: 'Armazenamento de resíduos metálicos.', ativo: true },
    { idLocal: 4, idEmpresa: 2, nome: 'Depósito de papel', descricao: 'Armazenamento de resíduos de papel.', ativo: true },
    { idLocal: 5, idEmpresa: 3, nome: 'Pátio de madeira', descricao: 'Armazenamento de resíduos de madeira.', ativo: true },
  ],
  // Não há resíduos/lotes/anúncios de exemplo sem fotografias e registros coerentes no schema.
  wastes: [], images: [], batches: [], listings: [], negotiations: [], negotiationItems: [], messages: [], destinations: [], destinationNegotiations: [],
};

@Injectable({ providedIn: 'root' })
export class DemoDataService {
  readonly data = signal<DemoDataset>(INITIAL_DATA);

  constructor() { this.initialize(); }

  initialize(): void {
    const loaded = {} as DemoDataset;
    try {
      const previousVersion = localStorage.getItem(SEED_VERSION_KEY);
      if (previousVersion && previousVersion !== DEMO_SEED_VERSION) this.archivePreviousSeed(previousVersion);
    } catch { /* storage may be blocked */ }
    for (const name of Object.keys(DEMO_STORAGE_KEYS) as (keyof DemoDataset)[]) {
      const key = DEMO_STORAGE_KEYS[name];
      const existing = this.safeRead<DemoDataset[typeof name]>(key);
      const value = existing ?? INITIAL_DATA[name];
      if (existing === null) this.safeWrite(key, value);
      (loaded[name] as DemoDataset[typeof name]) = value;
    }
    this.data.set(loaded);
    try { localStorage.setItem(SEED_VERSION_KEY, DEMO_SEED_VERSION); } catch { /* keep in-memory mode */ }
  }

  collection<K extends keyof DemoDataset>(name: K): DemoDataset[K] { return this.data()[name]; }

  save<K extends keyof DemoDataset>(name: K, value: DemoDataset[K]): void {
    this.data.update((current) => ({ ...current, [name]: value }));
    this.safeWrite(DEMO_STORAGE_KEYS[name], value);
  }

  nextId<K extends keyof DemoDataset>(name: K): number {
    const idFields: Record<keyof DemoDataset, string> = {
      companies: 'idEmpresa', users: 'idUsuario', storage: 'idLocal', wastes: 'idResiduo', images: 'idImagem', batches: 'idLote', listings: 'idAnuncio', negotiations: 'id_negociacao', negotiationItems: 'id_item', messages: 'id_mensagem', destinations: 'id_destinacao', destinationNegotiations: 'id_destinacao',
    };
    const field = idFields[name];
    const rows = this.collection(name) as unknown as Record<string, number>[];
    return rows.reduce((max, row) => Math.max(max, row[field] ?? 0), 0) + 1;
  }

  companyForUser(userId: number): DemoCompany | undefined {
    const user = this.collection('users').find((item) => item.idUsuario === userId);
    return this.collection('companies').find((item) => item.idEmpresa === user?.idEmpresa);
  }

  wastesForCompany(companyId: number): DemoWaste[] {
    const userIds = new Set(this.collection('users').filter((item) => item.idEmpresa === companyId).map((item) => item.idUsuario));
    return this.collection('wastes').filter((item) => userIds.has(item.idUsuario));
  }

  lotsForCompany(companyId: number): DemoBatch[] {
    const wasteIds = new Set(this.wastesForCompany(companyId).map((item) => item.idResiduo));
    return this.collection('batches').filter((item) => wasteIds.has(item.idResiduo));
  }

  companyForListing(listing: DemoListing): DemoCompany | undefined {
    const lot = this.collection('batches').find((item) => item.idLote === listing.idLote);
    const waste = this.collection('wastes').find((item) => item.idResiduo === lot?.idResiduo);
    return waste ? this.companyForUser(waste.idUsuario) : undefined;
  }

  wasteForListing(listing: DemoListing): DemoWaste | undefined {
    const lot = this.collection('batches').find((item) => item.idLote === listing.idLote);
    return this.collection('wastes').find((item) => item.idResiduo === lot?.idResiduo);
  }

  saveImagePreview(id: number, dataUrl: string): void {
    const previews = this.safeRead<Record<number, string>>(PREVIEW_CACHE_KEY) ?? {};
    previews[id] = dataUrl;
    this.safeWrite(PREVIEW_CACHE_KEY, previews);
  }

  imagePreview(id: number): string | null { return this.safeRead<Record<number, string>>(PREVIEW_CACHE_KEY)?.[id] ?? null; }

  restoreSeed(): void {
    try {
      for (const key of Object.values(DEMO_STORAGE_KEYS)) localStorage.removeItem(key);
      for (const key of Object.keys(localStorage)) if (key.startsWith('resicontrol_demo_v1_backup_')) localStorage.removeItem(key);
      localStorage.removeItem(PREVIEW_CACHE_KEY);
      localStorage.removeItem('gestao-residuos:v2:residuos');
      localStorage.removeItem('gestao-residuos:v2:armazenamentos');
      localStorage.removeItem('gestao-residuos:v2:lotes');
      localStorage.removeItem(SEED_VERSION_KEY);
    } catch { /* reset in-memory data even without storage access */ }
    this.data.set(INITIAL_DATA);
    this.initialize();
  }

  private archivePreviousSeed(version: string): void {
    if (version !== '1') return;
    for (const key of Object.values(DEMO_STORAGE_KEYS)) {
      const oldValue = localStorage.getItem(key);
      if (oldValue !== null) localStorage.setItem(`resicontrol_demo_v1_backup_${key}`, oldValue);
      localStorage.removeItem(key);
    }
    localStorage.removeItem(PREVIEW_CACHE_KEY);
  }

  private safeRead<T>(key: string): T | null {
    try { const value = localStorage.getItem(key); return value === null ? null : JSON.parse(value) as T; }
    catch { return null; }
  }

  private safeWrite(key: string, value: unknown): void {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* memory still works if quota is full */ }
  }
}
