import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, finalize } from 'rxjs';

import { SolicitacaoService } from '../services/solicitacao.service';

import { Solicitacao, RespostaSolicitacao } from '../models/solicitacao.model';

type FiltroSituacao = 'TODAS' | 'PENDENTE' | 'APROVADA' | 'REPROVADA' | 'SUSPENSA';

type AcaoSolicitacao = 'aprovar' | 'reprovar' | 'suspender' | 'reativar' | 'reabrir';

@Component({
  selector: 'app-painel-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './painel-admin.html',
  styleUrl: './painel-admin.css',
})
export class PainelAdmin implements OnInit {
  private readonly solicitacaoService = inject(SolicitacaoService);
  private readonly cdr = inject(ChangeDetectorRef);
  // ==========================================
  // VARIÁVEIS DO PAINEL
  // ==========================================

  solicitacoes: Solicitacao[] = [];

  solicitacaoSelecionada: Solicitacao | null = null;

  pesquisa = '';

  filtroSituacao: FiltroSituacao = 'TODAS';

  carregando = false;

  carregandoDetalhes = false;

  processando = false;

  mensagemSucesso = '';

  mensagemErro = '';

  modalDetalhesAberto = false;

  modalConfirmacaoAberto = false;

  acaoSelecionada: AcaoSolicitacao | null = null;

  empresaSelecionada: Solicitacao | null = null;

  // ==========================================
  // INICIALIZAÇÃO
  // ==========================================

  ngOnInit(): void {
    this.carregarSolicitacoes();
  }

  // ==========================================
  // LISTAR SOLICITAÇÕES
  // ==========================================

  carregarSolicitacoes(): void {
    if (this.carregando) {
      return;
    }

    this.carregando = true;
    this.mensagemErro = '';

    this.solicitacaoService
      .listarSolicitacoes()
      .pipe(
        finalize(() => {
          this.carregando = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (dados) => {
          this.solicitacoes = dados;
        },

        error: (erro) => {
          console.error('Erro ao carregar solicitações:', erro);

          this.mensagemErro = erro.error?.mensagem || 'Não foi possível carregar as solicitações.';
        },
      });
  }

  // ==========================================
  // IDENTIFICAR SITUAÇÃO DA EMPRESA
  // ==========================================

  obterSituacao(solicitacao: Solicitacao): FiltroSituacao {
    if (solicitacao.situacao === 'APROVADA' && !solicitacao.ativo) {
      return 'SUSPENSA';
    }

    return solicitacao.situacao;
  }

  // ==========================================
  // CONTADORES DO DASHBOARD
  // ==========================================

  get totalEmpresas(): number {
    return this.solicitacoes.length;
  }

  get totalPendentes(): number {
    return this.solicitacoes.filter((s) => s.situacao === 'PENDENTE').length;
  }

  get totalAprovadas(): number {
    return this.solicitacoes.filter((s) => s.situacao === 'APROVADA' && s.ativo).length;
  }

  get totalReprovadas(): number {
    return this.solicitacoes.filter((s) => s.situacao === 'REPROVADA').length;
  }

  get totalSuspensas(): number {
    return this.solicitacoes.filter((s) => s.situacao === 'APROVADA' && !s.ativo).length;
  }

  // ==========================================
  // PESQUISA E FILTROS
  // ==========================================

  get solicitacoesFiltradas(): Solicitacao[] {
    const termo = this.pesquisa.trim().toLowerCase();

    const termoNumerico = termo.replace(/\D/g, '');

    return this.solicitacoes.filter((s) => {
      const situacao = this.obterSituacao(s);

      const correspondeSituacao =
        this.filtroSituacao === 'TODAS' || situacao === this.filtroSituacao;

      const correspondePesquisa =
        !termo ||
        s.razaoSocial.toLowerCase().includes(termo) ||
        (s.nomeFantasia || '').toLowerCase().includes(termo) ||
        s.cnpj.includes(termo) ||
        (termoNumerico.length > 0 && s.cnpj.replace(/\D/g, '').includes(termoNumerico)) ||
        s.email.toLowerCase().includes(termo) ||
        (s.gestor?.nome || '').toLowerCase().includes(termo) ||
        s.cidade.toLowerCase().includes(termo);

      return correspondeSituacao && correspondePesquisa;
    });
  }

  alterarFiltro(filtro: FiltroSituacao): void {
    this.filtroSituacao = filtro;
  }

  limparFiltros(): void {
    this.pesquisa = '';
    this.filtroSituacao = 'TODAS';
  }

  // ==========================================
  // CONSULTAR DETALHES
  // ==========================================

  visualizarDetalhes(idEmpresa: number): void {
    if (this.carregandoDetalhes || this.processando) {
      return;
    }

    this.carregandoDetalhes = true;
    this.mensagemErro = '';

    this.solicitacaoService
      .buscarSolicitacao(idEmpresa)
      .pipe(
        finalize(() => {
          this.carregandoDetalhes = false;
        }),
      )
      .subscribe({
        next: (dados) => {
          this.solicitacaoSelecionada = dados;

          this.modalDetalhesAberto = true;
        },

        error: (erro) => {
          this.mensagemErro = erro.error?.mensagem || 'Não foi possível consultar os detalhes.';
        },
      });
  }

  fecharDetalhes(): void {
    this.modalDetalhesAberto = false;

    this.solicitacaoSelecionada = null;
  }

  // ==========================================
  // ABRIR CONFIRMAÇÃO DE AÇÃO
  // ==========================================

  solicitarAcao(solicitacao: Solicitacao, acao: AcaoSolicitacao): void {
    if (this.processando) {
      return;
    }

    this.mensagemSucesso = '';
    this.mensagemErro = '';

    this.empresaSelecionada = solicitacao;

    this.acaoSelecionada = acao;

    this.modalConfirmacaoAberto = true;
  }

  cancelarAcao(): void {
    if (this.processando) {
      return;
    }

    this.modalConfirmacaoAberto = false;

    this.empresaSelecionada = null;

    this.acaoSelecionada = null;
  }

  // ==========================================
  // TÍTULO DA CONFIRMAÇÃO
  // ==========================================

  get tituloConfirmacao(): string {
    switch (this.acaoSelecionada) {
      case 'aprovar':
        return 'Aprovar empresa';

      case 'reprovar':
        return 'Reprovar solicitação';

      case 'suspender':
        return 'Suspender empresa';

      case 'reativar':
        return 'Reativar empresa';

      case 'reabrir':
        return 'Reabrir solicitação';

      default:
        return 'Confirmar ação';
    }
  }

  // ==========================================
  // MENSAGEM DA CONFIRMAÇÃO
  // ==========================================

  get textoConfirmacao(): string {
    switch (this.acaoSelecionada) {
      case 'aprovar':
        return 'Deseja aprovar esta empresa e autorizar sua participação na plataforma?';

      case 'reprovar':
        return 'Deseja reprovar esta solicitação de cadastro?';

      case 'suspender':
        return 'Deseja suspender temporariamente o acesso desta empresa à plataforma?';

      case 'reativar':
        return 'Deseja restabelecer o acesso desta empresa à plataforma?';

      case 'reabrir':
        return 'Deseja retornar esta solicitação para uma nova análise?';

      default:
        return 'Deseja confirmar esta ação?';
    }
  }

  // ==========================================
  // EXECUTAR AÇÃO ADMINISTRATIVA
  // ==========================================

  confirmarAcao(): void {
    if (!this.empresaSelecionada || !this.acaoSelecionada || this.processando) {
      return;
    }

    const id = this.empresaSelecionada.idEmpresa;

    let requisicao: Observable<RespostaSolicitacao>;

    switch (this.acaoSelecionada) {
      case 'aprovar':
        requisicao = this.solicitacaoService.aprovar(id);

        break;

      case 'reprovar':
        requisicao = this.solicitacaoService.reprovar(id);

        break;

      case 'suspender':
        requisicao = this.solicitacaoService.suspender(id);

        break;

      case 'reativar':
        requisicao = this.solicitacaoService.reativar(id);

        break;

      case 'reabrir':
        requisicao = this.solicitacaoService.reabrir(id);

        break;

      default:
        return;
    }

    this.processando = true;

    this.mensagemSucesso = '';

    this.mensagemErro = '';

    requisicao
      .pipe(
        finalize(() => {
          this.processando = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (resposta) => {
          this.mensagemSucesso = resposta.mensagem;

          this.modalConfirmacaoAberto = false;

          this.empresaSelecionada = null;

          this.acaoSelecionada = null;

          this.fecharDetalhes();

          this.carregarSolicitacoes();
        },

        error: (erro) => {
          console.error('Erro ao executar ação:', erro);

          this.mensagemErro = erro.error?.mensagem || 'Não foi possível realizar esta ação.';

          this.modalConfirmacaoAberto = false;

          this.empresaSelecionada = null;

          this.acaoSelecionada = null;

          this.fecharDetalhes();
        },
      });
  }

  // ==========================================
  // FORMATAÇÃO DO CNPJ
  // ==========================================

  formatarCnpj(cnpj: string): string {
    return cnpj
      .replace(/\D/g, '')
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }

  // ==========================================
  // FORMATAÇÃO DO CPF
  // ==========================================

  formatarCpf(cpf: string): string {
    return cpf
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  // ==========================================
  // FORMATAÇÃO DO TELEFONE
  // ==========================================

  formatarTelefone(telefone: string): string {
    const numeros = telefone.replace(/\D/g, '');

    if (numeros.length === 11) {
      return numeros.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    }

    if (numeros.length === 10) {
      return numeros.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    }

    return telefone;
  }

  // ==========================================
  // FORMATAÇÃO DO CEP
  // ==========================================

  formatarCep(cep: string): string {
    return cep.replace(/\D/g, '').replace(/^(\d{5})(\d{3})$/, '$1-$2');
  }

  // ==========================================
  // LIMPAR MENSAGENS
  // ==========================================

  limparMensagens(): void {
    this.mensagemSucesso = '';

    this.mensagemErro = '';
  }
}
