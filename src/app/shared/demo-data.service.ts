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
import { DEMO_IMAGE_PREVIEWS, INITIAL_DATA } from './demo-seed';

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
export interface DemoCompanyRequest {
  idSolicitacao: number;
  empresa: Omit<DemoCompany, 'idEmpresa'>;
  gestor: { nome: string; cpf: string; email: string; telefone: string };
  dataSolicitacao: string;
  status: 'PENDENTE' | 'APROVADA' | 'RECUSADA';
}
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
  companyRequests: DemoCompanyRequest[];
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
  companyRequests: 'resicontrol_demo_company_requests',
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
const DEMO_SEED_VERSION = '3';
const SEED_IMAGE_PREFIX = '/demo/seed/images/';

@Injectable({ providedIn: 'root' })
export class DemoDataService {
  readonly data = signal<DemoDataset>(structuredClone(INITIAL_DATA));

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
      const value = existing ?? structuredClone(INITIAL_DATA[name]);
      if (existing === null) this.safeWrite(key, value);
      (loaded[name] as DemoDataset[typeof name]) = value;
    }
    this.data.set(loaded);
    this.seedImagePreviews(loaded.images);
    try { localStorage.setItem(SEED_VERSION_KEY, DEMO_SEED_VERSION); } catch { /* keep in-memory mode */ }
  }

  collection<K extends keyof DemoDataset>(name: K): DemoDataset[K] { return this.data()[name]; }

  save<K extends keyof DemoDataset>(name: K, value: DemoDataset[K]): void {
    this.data.update((current) => ({ ...current, [name]: value }));
    this.safeWrite(DEMO_STORAGE_KEYS[name], value);
  }

  nextId<K extends keyof DemoDataset>(name: K): number {
    const idFields: Record<keyof DemoDataset, string> = {
      companies: 'idEmpresa', companyRequests: 'idSolicitacao', users: 'idUsuario', storage: 'idLocal', wastes: 'idResiduo', images: 'idImagem', batches: 'idLote', listings: 'idAnuncio', negotiations: 'id_negociacao', negotiationItems: 'id_item', messages: 'id_mensagem', destinations: 'id_destinacao', destinationNegotiations: 'id_destinacao',
    };
    const field = idFields[name];
    const rows = this.collection(name) as unknown as Record<string, number>[];
    return rows.reduce((max, row) => Math.max(max, row[field] ?? 0), 0) + 1;
  }

  // ---------- relacionamentos ----------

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

  /** Empresa anunciante (vendedor) e solicitante (comprador) de uma negociacao. */
  negotiationCompanies(negotiation: DemoNegotiation): { sellerId: number | null; buyerId: number } {
    const listing = this.collection('listings').find((item) => item.idAnuncio === negotiation.id_anuncio);
    const seller = listing ? this.companyForListing(listing) : undefined;
    return { sellerId: seller?.idEmpresa ?? null, buyerId: negotiation.id_empresa_solicitante };
  }

  // ---------- regras de saldo e vigencia ----------

  /** Data local de hoje no formato AAAA-MM-DD. */
  hojeLocal(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  arredondar(valor: number): number { return Math.round(valor * 1000) / 1000; }

  /** Anuncio ATIVO e nao expirado. */
  anuncioVigente(listing: DemoListing): boolean {
    return listing.status === 'ATIVO' && (!listing.dataExpiracao || listing.dataExpiracao >= this.hojeLocal());
  }

  /** Saldo do lote = quantidade inicial - itens de negociacoes CONCLUIDAS. */
  saldoDoLote(idLote: number): number {
    const lote = this.collection('batches').find((item) => item.idLote === idLote);
    if (!lote) return 0;
    const concluidas = new Set(this.collection('negotiations').filter((n) => n.status === 'CONCLUIDA').map((n) => n.id_negociacao));
    const usado = this.collection('negotiationItems')
      .filter((item) => item.id_lote === idLote && concluidas.has(item.id_negociacao))
      .reduce((total, item) => total + item.quantidade, 0);
    return Math.max(0, this.arredondar(lote.quantidadeInicial - usado));
  }

  /** Quantidade ja vendida (negociacoes CONCLUIDAS) de um anuncio. */
  quantidadeConcluidaNoAnuncio(idAnuncio: number): number {
    const total = this.collection('negotiations')
      .filter((n) => n.id_anuncio === idAnuncio && n.status === 'CONCLUIDA')
      .reduce((soma, n) => soma + n.quantidade_solicitada, 0);
    return this.arredondar(total);
  }

  /** Quantidade ja reservada (ACEITA ou CONCLUIDA) de um anuncio. */
  quantidadeComprometidaNoAnuncio(idAnuncio: number): number {
    const total = this.collection('negotiations')
      .filter((n) => n.id_anuncio === idAnuncio && (n.status === 'ACEITA' || n.status === 'CONCLUIDA'))
      .reduce((soma, n) => soma + n.quantidade_solicitada, 0);
    return this.arredondar(total);
  }

  /** Quanto ainda pode ser solicitado em um anuncio. */
  disponivelNoAnuncio(idAnuncio: number): number {
    const anuncio = this.collection('listings').find((item) => item.idAnuncio === idAnuncio);
    if (!anuncio) return 0;
    const restanteDoAnuncio = anuncio.quantidadeOfertada - this.quantidadeComprometidaNoAnuncio(idAnuncio);
    return Math.max(0, this.arredondar(Math.min(restanteDoAnuncio, this.saldoDoLote(anuncio.idLote))));
  }

  /** Quanto do lote ainda pode ser colocado em um NOVO anuncio. */
  quantidadeLivreParaAnunciar(idLote: number): number {
    const hoje = this.hojeLocal();
    const emAberto = this.collection('listings')
      .filter((a) => a.idLote === idLote && (a.status === 'ATIVO' || a.status === 'PAUSADO') && (!a.dataExpiracao || a.dataExpiracao >= hoje))
      .reduce((total, a) => total + Math.max(0, a.quantidadeOfertada - this.quantidadeConcluidaNoAnuncio(a.idAnuncio)), 0);
    return Math.max(0, this.arredondar(this.saldoDoLote(idLote) - emAberto));
  }

  // ---------- imagens ----------

  saveImagePreview(id: number, dataUrl: string): void {
    const previews = this.safeRead<Record<number, string>>(PREVIEW_CACHE_KEY) ?? {};
    previews[id] = dataUrl;
    this.safeWrite(PREVIEW_CACHE_KEY, previews);
  }

  imagePreview(id: number): string | null { return this.safeRead<Record<number, string>>(PREVIEW_CACHE_KEY)?.[id] ?? null; }

  // ---------- reset ----------

  restoreSeed(): void {
    try {
      for (const key of Object.values(DEMO_STORAGE_KEYS)) localStorage.removeItem(key);
      for (const key of Object.keys(localStorage)) if (/^resicontrol_demo_v\d+_backup_/.test(key)) localStorage.removeItem(key);
      localStorage.removeItem(PREVIEW_CACHE_KEY);
      localStorage.removeItem('gestao-residuos:v2:residuos');
      localStorage.removeItem('gestao-residuos:v2:armazenamentos');
      localStorage.removeItem('gestao-residuos:v2:lotes');
      localStorage.removeItem(SEED_VERSION_KEY);
    } catch { /* reset in-memory data even without storage access */ }
    this.data.set(structuredClone(INITIAL_DATA));
    this.initialize();
  }

  private seedImagePreviews(images: DemoImage[]): void {
    const previews = this.safeRead<Record<number, string>>(PREVIEW_CACHE_KEY) ?? {};
    let alterado = false;
    for (const image of images) {
      if (!image.caminhoRelativo.startsWith(SEED_IMAGE_PREFIX) || previews[image.idImagem]) continue;
      const preview = DEMO_IMAGE_PREVIEWS[image.idImagem];
      if (preview) { previews[image.idImagem] = preview; alterado = true; }
    }
    if (alterado) this.safeWrite(PREVIEW_CACHE_KEY, previews);
  }

  /** Versao nova do seed: guarda os dados antigos como backup e comeca do zero. */
  private archivePreviousSeed(version: string): void {
    for (const key of Object.values(DEMO_STORAGE_KEYS)) {
      const oldValue = localStorage.getItem(key);
      if (oldValue !== null) {
        try { localStorage.setItem(`resicontrol_demo_v${version}_backup_${key}`, oldValue); } catch { /* sem espaco: segue sem backup */ }
      }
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
