import type { DemoRole } from './demo-data.service';

export interface NavigationItem {
  label: string;
  icon: string;
  route?: string;
  action?: 'debugProfiles';
  disabled?: boolean;
  restoreDemoData?: boolean;
}

export const PUBLIC_NAVIGATION: NavigationItem[] = [
  { label: 'Marketplace', icon: '♻', route: '/marketplace' },
  { label: 'Entrar', icon: '↪', route: '/login' },
  { label: 'Venha fazer parte!', icon: '+', route: '/solicitar-empresa' },
  { label: 'Testar site debug', icon: '⚙', action: 'debugProfiles' },
];

export const NAVIGATION_BY_ROLE: Record<DemoRole, NavigationItem[]> = {
  OPERADOR: [
    { label: 'Resíduos', icon: '♻', route: '/gestao-residuos/residuos' },
    { label: 'Testar site debug', icon: '⚙', action: 'debugProfiles' },
  ],
  GESTOR: [
    { label: 'Visão geral', icon: '▦', route: '/gestor/painel' },
    { label: 'Minha empresa', icon: '▤', disabled: true },
    { label: 'Usuários', icon: '♙', route: '/gestor/painel/usuarios' },
    { label: 'Resíduos', icon: '♻', route: '/gestao-residuos/residuos' },
    { label: 'Armazenamentos', icon: '▣', route: '/gestao-residuos/armazenamentos' },
    { label: 'Lotes', icon: '⬡', route: '/gestao-residuos/lotes' },
    { label: 'Marketplace', icon: '▧', route: '/marketplace' },
    { label: 'Negociações', icon: '⇄', route: '/negociacoes' },
    { label: 'Destinações', icon: '⌁', route: '/destinacoes' },
    { label: 'Relatórios', icon: '▥', disabled: true },
    { label: 'Configurações', icon: '⚙', disabled: true },
    { label: 'Testar site debug', icon: '⚙', action: 'debugProfiles' },
  ],
  ADMINISTRADOR: [
    { label: 'Visão geral', icon: '▦', route: '/gestor/painel' },
    { label: 'Empresas', icon: '▤', route: '/cadastro-empresa' },
    { label: 'Usuários', icon: '♙', route: '/gestor/painel/usuarios' },
    { label: 'Configurações administrativas', icon: '⚙', disabled: true },
    { label: 'Restaurar dados demonstrativos', icon: '⟳', restoreDemoData: true },
    { label: 'Testar site debug', icon: '⚙', action: 'debugProfiles' },
  ],
};

export const ROLES = {
  administrator: 'ADMINISTRADOR',
  manager: 'GESTOR',
  operator: 'OPERADOR',
} as const satisfies Record<string, DemoRole>;
