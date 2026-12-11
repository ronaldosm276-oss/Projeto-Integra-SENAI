import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';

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

  // ==========================================
  // INFORMAÇÕES DO GESTOR
  // Dados fictícios para demonstração
  // ==========================================

  gestor = {
    nome: 'Gestor',
    email: 'gestor@exemplo.com',
    cargo: 'Gestor',
    empresa: 'Empresa demonstrativa',
  };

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

  indicadores: Indicador[] = [
    {
      titulo: 'Usuários ativos',
      valor: '2',
      descricao: 'Usuários com acesso habilitado',
      icone: 'usuarios',
      cor: 'verde',
    },
    {
      titulo: 'Resíduos cadastrados',
      valor: '12',
      descricao: 'Materiais registrados',
      icone: 'residuos',
      cor: 'azul',
    },
    {
      titulo: 'Negociações em andamento',
      valor: '4',
      descricao: 'Operações em acompanhamento',
      icone: 'negociacoes',
      cor: 'laranja',
    },
    {
      titulo: 'Material reaproveitado',
      valor: '850 kg',
      descricao: 'Total de material reaproveitado',
      icone: 'folha',
      cor: 'verde',
    },
  ];

  // ==========================================
  // DADOS DO GRÁFICO
  // ==========================================

  movimentacoes: Movimentacao[] = [
    { mes: 'Jul', quantidade: 120 },
    { mes: 'Ago', quantidade: 180 },
    { mes: 'Set', quantidade: 150 },
    { mes: 'Out', quantidade: 240 },
    { mes: 'Nov', quantidade: 210 },
    { mes: 'Dez', quantidade: 300 },
  ];

  // ==========================================
  // ATIVIDADES RECENTES
  // ==========================================

  atividades: Atividade[] = [
    {
      titulo: 'Novo usuário cadastrado',
      descricao: 'Um colaborador foi adicionado à empresa.',
      horario: 'Há 10 minutos',
      tipo: 'usuario',
    },
    {
      titulo: 'Novo resíduo registrado',
      descricao: 'Um material foi adicionado ao sistema.',
      horario: 'Há 35 minutos',
      tipo: 'residuo',
    },
    {
      titulo: 'Negociação iniciada',
      descricao: 'Uma nova negociação foi registrada.',
      horario: 'Há 2 horas',
      tipo: 'negociacao',
    },
    {
      titulo: 'Informações atualizadas',
      descricao: 'Os dados da empresa foram atualizados.',
      horario: 'Há 3 horas',
      tipo: 'empresa',
    },
  ];

  // ==========================================
  // NOTIFICAÇÕES
  // ==========================================

  notificacoes = [
    {
      titulo: 'Bem-vindo à plataforma!',
      descricao: 'Seu painel administrativo está disponível.',
      lida: false,
    },
    {
      titulo: 'Gerenciamento de usuários',
      descricao: 'Você pode cadastrar novos colaboradores.',
      lida: false,
    },
  ];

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

    this.router.navigate(['/login']);
  }
}
