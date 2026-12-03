import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { DemoDataService } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';

interface ItemMenu {
  nome: string;
  icone: string;
  rota: string | null;
}

interface Indicador {
  titulo: string;
  valor: string;
  descricao: string;
  icone: string;
  cor: string;
}

interface Movimentacao {
  mes: string;
  quantidade: number;
}

interface Atividade {
  titulo: string;
  descricao: string;
  horario: string;
  tipo: string;
}

@Component({
  selector: 'app-painel-gestor',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './painel-gestor.html',
  styleUrl: './painel-gestor.css',
})
export class PainelGestor {
  private readonly router = inject(Router);
  private readonly demoData = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);

  // ==========================================
  // INFORMAÇÕES DO GESTOR
  // Dados fictícios para demonstração
  // ==========================================

  get gestor() {
    const sessao = this.session.session();
    const usuario = this.demoData.collection('users').find((item) => item.idUsuario === sessao?.userId);
    const empresa = this.demoData.collection('companies').find((item) => item.idEmpresa === sessao?.companyId);
    return { nome: usuario?.nome ?? 'Visitante', email: usuario?.email ?? '', cargo: sessao?.cargo ?? 'Sem sessão', empresa: empresa?.nomeFantasia ?? 'Escopo administrativo global' };
  }

  // ==========================================
  // CONTROLE DA INTERFACE
  // ==========================================

  menuAberto = true;
  menuMobileAberto = false;
  perfilAberto = false;
  notificacoesAbertas = false;

  mensagemAviso = '';

  // ==========================================
  // MENU LATERAL
  // ==========================================

  itensMenu: ItemMenu[] = [
    {
      nome: 'Visão geral',
      icone: 'dashboard',
      rota: '/gestor/painel',
    },
    {
      nome: 'Usuários',
      icone: 'usuarios',
      rota: '/gestor/painel/usuarios',
    },
    {
      nome: 'Minha empresa',
      icone: 'empresa',
      rota: null,
    },
    {
      nome: 'Resíduos',
      icone: 'residuos',
      rota: null,
    },
    {
      nome: 'Negociações',
      icone: 'negociacoes',
      rota: null,
    },
    {
      nome: 'Relatórios',
      icone: 'relatorios',
      rota: null,
    },
    {
      nome: 'Configurações',
      icone: 'configuracoes',
      rota: null,
    },
  ];

  // ==========================================
  // INDICADORES DO DASHBOARD
  // ==========================================

  get indicadores(): Indicador[] {
    const companyId = this.escopoEmpresa;
    const todos = this.session.session()?.cargo === 'ADMINISTRADOR';
    const usuarios = this.demoData.collection('users').filter((item) => (todos || item.idEmpresa === companyId) && item.ativo);
    const companies = todos ? this.demoData.collection('companies').map((item) => item.idEmpresa) : [companyId ?? -1];
    const residuos = companies.flatMap((id) => this.demoData.wastesForCompany(id));
    const anuncios = this.demoData.collection('listings').filter((item) => todos || companies.includes(this.demoData.companyForListing(item)?.idEmpresa ?? -1));
    const destinos = this.demoData.collection('destinations').filter((item) => todos || item.id_empresa_remetente === companyId || item.id_empresa_destinataria === companyId);
    return [
      { titulo: 'Usuários ativos', valor: String(usuarios.length), descricao: 'Usuários com acesso habilitado', icone: 'usuarios', cor: 'verde' },
      { titulo: 'Resíduos cadastrados', valor: String(residuos.length), descricao: 'Materiais registrados', icone: 'residuos', cor: 'azul' },
      { titulo: 'Anúncios ativos', valor: String(anuncios.filter((item) => item.status === 'ATIVO').length), descricao: 'Anúncios registrados', icone: 'negociacoes', cor: 'laranja' },
      { titulo: 'Destinações registradas', valor: String(destinos.length), descricao: 'Registros de destinação', icone: 'folha', cor: 'verde' },
    ];
  }

  // ==========================================
  // DADOS DO GRÁFICO
  // ==========================================

  get movimentacoes(): Movimentacao[] {
    const companyId = this.escopoEmpresa;
    const todos = this.session.session()?.cargo === 'ADMINISTRADOR';
    const companies = todos ? this.demoData.collection('companies').map((item) => item.idEmpresa) : [companyId ?? -1];
    const residuos = companies.flatMap((id) => this.demoData.wastesForCompany(id));
    const hoje = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const data = new Date(hoje.getFullYear(), hoje.getMonth() - 5 + index, 1);
      const mes = data.toLocaleDateString('pt-BR', { month: 'short' });
      const quantidade = residuos.filter((item) => { const cadastro = new Date(item.dataCadastro); return cadastro.getMonth() === data.getMonth() && cadastro.getFullYear() === data.getFullYear(); }).length;
      return { mes, quantidade };
    });
  }

  // ==========================================
  // ATIVIDADES RECENTES
  // ==========================================

  get atividades(): Atividade[] {
    const companyId = this.escopoEmpresa;
    const todos = this.session.session()?.cargo === 'ADMINISTRADOR';
    const usuarios = this.demoData.collection('users').filter((item) => todos || item.idEmpresa === companyId);
    const companies = todos ? this.demoData.collection('companies').map((item) => item.idEmpresa) : [companyId ?? -1];
    const residuos = companies.flatMap((id) => this.demoData.wastesForCompany(id));
    const anuncios = this.demoData.collection('listings').filter((item) => todos || companies.includes(this.demoData.companyForListing(item)?.idEmpresa ?? -1));
    return [
      ...usuarios.slice(-1).map((item) => ({ titulo: 'Usuário demonstrativo', descricao: `${item.nome} · ${item.cargo}`, horario: item.dataCadastro ?? '', tipo: 'usuario' })),
      ...residuos.slice(-1).map((item) => ({ titulo: 'Resíduo registrado', descricao: item.nome, horario: item.dataCadastro, tipo: 'residuo' })),
      ...anuncios.slice(-2).map((item) => ({ titulo: 'Anúncio registrado', descricao: item.titulo, horario: item.dataPublicacao, tipo: 'negociacao' })),
    ];
  }

  // ==========================================
  // NOTIFICAÇÕES
  // ==========================================

  notificacoes: { titulo: string; descricao: string; lida: boolean }[] = [];

  private get escopoEmpresa(): number | null { return this.session.session()?.companyId ?? null; }

  // ==========================================
  // PROPRIEDADES CALCULADAS
  // ==========================================

  get iniciaisGestor(): string {
    return this.gestor.nome
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((nome) => nome.charAt(0).toUpperCase())
      .join('');
  }

  get dataAtual(): Date {
    return new Date();
  }

  get maiorMovimentacao(): number {
    return Math.max(1, ...this.movimentacoes.map((item) => item.quantidade));
  }

  get escalaGrafico(): number[] {
    const maximo = Math.max(1, this.maiorMovimentacao);
    return Array.from(new Set([maximo, Math.ceil(maximo * .75), Math.ceil(maximo * .5), Math.ceil(maximo * .25), 0]));
  }

  get totalNotificacoes(): number {
    return this.notificacoes.filter((item) => !item.lida).length;
  }

  get paginaInicial(): boolean {
    return this.router.url.split('?')[0] === '/gestor/painel';
  }

  get tituloPagina(): string {
    const rotaAtual = this.router.url.split('?')[0];

    const item = this.itensMenu.find((menu) => menu.rota === rotaAtual);

    return item?.nome ?? 'Painel administrativo';
  }

  // ==========================================
  // CONTROLE DO GRÁFICO
  // ==========================================

  calcularAltura(quantidade: number): number {
    return (quantidade / this.maiorMovimentacao) * 100;
  }

  // ==========================================
  // CONTROLE DO MENU
  // ==========================================

  alternarMenu(): void {
    this.menuAberto = !this.menuAberto;
  }

  alternarMenuMobile(): void {
    this.menuMobileAberto = !this.menuMobileAberto;
  }

  fecharMenuMobile(): void {
    this.menuMobileAberto = false;
  }

  rotaAtiva(rota: string | null): boolean {
    if (!rota) {
      return false;
    }

    return this.router.url.split('?')[0] === rota;
  }

  navegar(item: ItemMenu): void {
    this.mensagemAviso = '';
    this.perfilAberto = false;
    this.notificacoesAbertas = false;

    if (!item.rota) {
      this.mensagemAviso = `O módulo "${item.nome}" ainda está em desenvolvimento.`;

      this.fecharMenuMobile();
      return;
    }

    this.router.navigateByUrl(item.rota);

    this.fecharMenuMobile();
  }

  // ==========================================
  // ACESSOS RÁPIDOS
  // ==========================================

  gerenciarUsuarios(): void {
    this.mensagemAviso = '';

    this.router.navigate(['/gestor/painel/usuarios']);
  }

  gerenciarEmpresa(): void {
    this.mensagemAviso = 'O gerenciamento dos dados da empresa ainda será desenvolvido.';
  }

  cadastrarResiduo(): void {
    this.mensagemAviso = 'O cadastro de resíduos ainda será integrado ao painel.';
  }

  fecharAviso(): void {
    this.mensagemAviso = '';
  }

  // ==========================================
  // PERFIL DO GESTOR
  // ==========================================

  alternarPerfil(): void {
    this.perfilAberto = !this.perfilAberto;
    this.notificacoesAbertas = false;
  }

  abrirPerfil(): void {
    this.perfilAberto = false;

    this.mensagemAviso = 'A edição do perfil ainda será desenvolvida.';
  }

  // ==========================================
  // NOTIFICAÇÕES
  // ==========================================

  alternarNotificacoes(): void {
    this.notificacoesAbertas = !this.notificacoesAbertas;
    this.perfilAberto = false;
  }

  marcarNotificacoesComoLidas(): void {
    this.notificacoes.forEach((item) => {
      item.lida = true;
    });
  }

  // ==========================================
  // SAIR DA CONTA
  // ==========================================

  sair(): void {
    const confirmar = window.confirm('Deseja realmente sair da sua conta?');

    if (!confirmar) {
      return;
    }

    this.session.endSession();
  }
}
