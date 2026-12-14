import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SolicitacaoEmpresa } from '../models/solicitacao-empresa.model';
import { EmpresaService } from '../services/empresa.service';
import { Empresa } from '../models/empresa.model';

@Component({
  selector: 'app-empresas-admin',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <main class="page">
      <header class="section-heading">
        <div>
          <p class="eyebrow">ADMINISTRAÇÃO DA PLATAFORMA</p>
          <h1>Empresas</h1>
          <p>Empresas cadastradas na plataforma.</p>
        </div>
        <a class="botao-primario" routerLink="/admin/empresas/nova">Cadastrar uma nova empresa</a>
      </header>
      <section class="panel">
        @if (empresas.length) {
          <div class="tabela-empresas" role="table" aria-label="Empresas cadastradas">
            <div class="linha cabecalho" role="row">
              <span>Empresa</span><span>Localização</span><span>Status</span><span>Ação</span>
            </div>
            @for (empresa of empresas; track empresa.idEmpresa) {
              <div class="linha" role="row">
                <strong>{{ empresa.nomeFantasia || empresa.razaoSocial }}</strong>
                <span>{{ empresa.cidade }} · {{ empresa.estado }}</span>
                <span>{{ empresa.ativo ? 'Ativa' : 'Inativa' }}</span>
                <button type="button" class="botao-secundario" (click)="alternarAtivo(empresa)">
                  {{ empresa.ativo ? 'Desativar' : 'Ativar' }}
                </button>
              </div>
            }
          </div>
        } @else {
          <p class="estado-vazio">Ainda não há empresas cadastradas.</p>
        }
      </section>
      <section class="solicitacoes">
        <h2>Solicitações de cadastro</h2>
        @if (solicitacoesPendentes.length) {
          @for (solicitacao of solicitacoesPendentes; track solicitacao.idSolicitacao) {
            <article class="solicitacao panel">
              <div>
                <h3>{{ solicitacao.empresa.nomeFantasia || solicitacao.empresa.razaoSocial }}</h3>
                <p>
                  CNPJ {{ solicitacao.empresa.cnpj }} · {{ solicitacao.empresa.cidade }} ·
                  {{ solicitacao.empresa.estado }}
                </p>
                <p>Gestor: {{ solicitacao.gestor.nome }} · {{ solicitacao.gestor.email }}</p>
                <small>Recebida em {{ solicitacao.dataSolicitacao | date: 'short' }}</small>
              </div>
              <div class="acoes">
                <button
                  type="button"
                  class="botao-primario"
                  (click)="aprovarSolicitacao(solicitacao)"
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  class="botao-secundario"
                  (click)="recusarSolicitacao(solicitacao)"
                >
                  Recusar
                </button>
              </div>
            </article>
          }
        } @else {
          <p class="estado-vazio panel">Não há solicitações pendentes.</p>
        }
        @if (mensagemSolicitacao) {
          <p role="status">{{ mensagemSolicitacao }}</p>
        }
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin-bottom: 24px;
      }
      .eyebrow {
        color: var(--rc-green-800);
        font-weight: 700;
        letter-spacing: 0.08em;
      }
      .botao-primario,
      .botao-secundario {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 42px;
        padding: 0 16px;
        border-radius: 8px;
        text-decoration: none;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      }
      .botao-primario {
        background: var(--rc-green-800);
        color: white;
      }
      .botao-secundario {
        border: 1px solid #cbd5e1;
        background: white;
        color: #26352c;
      }
      .panel {
        padding: 0;
        overflow: hidden;
      }
      .linha {
        display: grid;
        grid-template-columns: 1.5fr 1.2fr 0.7fr auto;
        align-items: center;
        gap: 16px;
        padding: 16px 20px;
        border-bottom: 1px solid #e5ece7;
      }
      .linha:last-child {
        border-bottom: 0;
      }
      .cabecalho {
        font-weight: 700;
        background: #f7faf8;
      }
      .estado-vazio {
        padding: 24px;
        color: #64748b;
      }
      .solicitacoes {
        margin-top: 28px;
      }
      .solicitacoes h2 {
        margin-bottom: 14px;
      }
      .solicitacao {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
        padding: 18px;
        margin-bottom: 12px;
      }
      .solicitacao h3,
      .solicitacao p {
        margin: 0 0 6px;
      }
      .acoes {
        display: flex;
        gap: 8px;
      }
      .acoes button {
        white-space: nowrap;
      }
      @media (max-width: 680px) {
        .section-heading,
        .solicitacao {
          align-items: flex-start;
          flex-direction: column;
        }
        .linha {
          grid-template-columns: 1fr 1fr;
        }
        .cabecalho {
          display: none;
        }
      }
    `,
  ],
})
export class EmpresasAdmin {
  private readonly empresaService = inject(EmpresaService);
  private readonly empresasState = signal<Empresa[]>([]);
  get empresas(): Empresa[] {
    return this.empresasState();
  }
  set empresas(valor: Empresa[]) {
    this.empresasState.set(valor);
  }
  private readonly solicitacoesPendentesState = signal<SolicitacaoEmpresa[]>([]);
  get solicitacoesPendentes(): SolicitacaoEmpresa[] {
    return this.solicitacoesPendentesState();
  }
  set solicitacoesPendentes(valor: SolicitacaoEmpresa[]) {
    this.solicitacoesPendentesState.set(valor);
  }
  private readonly mensagemSolicitacaoState = signal<string>('');
  get mensagemSolicitacao(): string {
    return this.mensagemSolicitacaoState();
  }
  set mensagemSolicitacao(valor: string) {
    this.mensagemSolicitacaoState.set(valor);
  }
  constructor() {
    this.carregarEmpresas();
  }
  private carregarEmpresas(): void {
    this.empresaService
      .listarEmpresas()
      .subscribe({
        next: (empresas) => (this.empresas = empresas),
        error: () => (this.mensagemSolicitacao = 'Não foi possível carregar empresas.'),
      });
    this.empresaService
      .listarSolicitacoes()
      .subscribe({
        next: (itens) =>
          (this.solicitacoesPendentes = itens.filter((i) => i.status === 'PENDENTE')),
        error: () => (this.mensagemSolicitacao = 'Não foi possível carregar solicitações.'),
      });
  }
  alternarAtivo(empresa: Empresa): void {
    if (!empresa.idEmpresa) return;
    this.empresaService
      .atualizarEmpresa(empresa.idEmpresa, { ...empresa, ativo: !empresa.ativo })
      .subscribe({
        next: () => this.carregarEmpresas(),
        error: () => (this.mensagemSolicitacao = 'Não foi possível alterar a empresa.'),
      });
  }
  aprovarSolicitacao(solicitacao: SolicitacaoEmpresa): void {
    this.alterarSolicitacao(solicitacao, 'APROVADA');
  }
  recusarSolicitacao(solicitacao: SolicitacaoEmpresa): void {
    this.alterarSolicitacao(solicitacao, 'RECUSADA');
  }
  private alterarSolicitacao(
    solicitacao: SolicitacaoEmpresa,
    status: 'APROVADA' | 'RECUSADA',
  ): void {
    this.empresaService.alterarSolicitacao(solicitacao.idSolicitacao, status).subscribe({
      next: () => {
        this.mensagemSolicitacao = 'Solicitação atualizada.';
        this.carregarEmpresas();
      },
      error: () => (this.mensagemSolicitacao = 'Não foi possível atualizar a solicitação.'),
    });
  }
}
