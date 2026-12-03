import type { DemoRole } from './demo-data.service';

export interface NavigationItem {
  label: string;
  icon: string;
  route?: string;
  action?: 'debugProfiles';
  restoreDemoData?: boolean;
}

export const HOME_BY_ROLE: Record<DemoRole, string> = {
  ADMINISTRADOR: '/admin/painel',
  GESTOR: '/gestor/painel',
  OPERADOR: '/gestao-residuos/residuos',
};

const DEBUG: NavigationItem = { label: 'Testar site debug', icon: '⚙', action: 'debugProfiles' };

export const PUBLIC_NAVIGATION: NavigationItem[] = [
  { label: 'Marketplace', icon: '♻', route: '/marketplace' },
  { label: 'Entrar', icon: '↪', route: '/login' },
  { label: 'Venha fazer parte!', icon: '+', route: '/solicitar-empresa' },
  DEBUG,
];

export const NAVIGATION_BY_ROLE: Record<DemoRole, NavigationItem[]> = {
  OPERADOR: [
    { label: 'Resíduos', icon: '♻', route: '/gestao-residuos/residuos' },
    { label: 'Armazenamentos', icon: '▣', route: '/gestao-residuos/armazenamentos' },
    DEBUG,
  ],
  GESTOR: [
    { label: 'Visão geral', icon: '▦', route: '/gestor/painel' },
    { label: 'Usuários', icon: '♙', route: '/gestor/usuarios' },
    { label: 'Resíduos', icon: '♻', route: '/gestao-residuos/residuos' },
    { label: 'Armazenamentos', icon: '▣', route: '/gestao-residuos/armazenamentos' },
    { label: 'Lotes', icon: '⬡', route: '/gestao-residuos/lotes' },
    { label: 'Meus anúncios', icon: '▧', route: '/marketplace/anuncios/novo' },
    { label: 'Marketplace', icon: '▧', route: '/marketplace' },
    { label: 'Negociações', icon: '⇄', route: '/negociacoes' },
    { label: 'Destinações', icon: '⌁', route: '/destinacoes' },
    DEBUG,
  ],
  ADMINISTRADOR: [
    { label: 'Visão geral', icon: '▦', route: '/admin/painel' },
    { label: 'Empresas', icon: '▤', route: '/admin/empresas' },
    { label: 'Usuários', icon: '♙', route: '/admin/usuarios' },
    { label: 'Assinaturas', icon: '$', route: '/admin/assinaturas' },
    { label: 'Marketplace', icon: '▧', route: '/marketplace' },
    { label: 'Restaurar dados demonstrativos', icon: '⟳', restoreDemoData: true },
    DEBUG,
  ],
};

export const ROLES = {
  administrator: 'ADMINISTRADOR',
  manager: 'GESTOR',
  operator: 'OPERADOR',
} as const satisfies Record<string, DemoRole>;
