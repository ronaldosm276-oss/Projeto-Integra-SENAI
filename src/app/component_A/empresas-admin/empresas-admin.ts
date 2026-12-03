import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoDataService, type DemoCompanyRequest } from '../../shared/demo-data.service';
import { EmpresaService } from '../services/empresa.service';
import { Empresa } from '../models/empresa.model';

@Component({
  selector: 'app-empresas-admin',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <main class="page">
      <header class="section-heading">
        <div><p class="eyebrow">ADMINISTRAÇÃO DA PLATAFORMA</p><h1>Empresas</h1><p>Empresas cadastradas na plataforma.</p></div>
        <a class="botao-primario" routerLink="/admin/empresas/nova">Cadastrar uma nova empresa</a>
      </header>
      <section class="panel">
        @if (empresas.length) {
          <div class="tabela-empresas" role="table" aria-label="Empresas cadastradas">
            <div class="linha cabecalho" role="row"><span>Empresa</span><span>Localização</span><span>Status</span><span>Ação</span></div>
            @for (empresa of empresas; track empresa.idEmpresa) {
              <div class="linha" role="row">
                <strong>{{ empresa.nomeFantasia || empresa.razaoSocial }}</strong>
                <span>{{ empresa.cidade }} · {{ empresa.estado }}</span>
                <span>{{ empresa.ativo ? 'Ativa' : 'Inativa' }}</span>
                <button type="button" class="botao-secundario" (click)="alternarAtivo(empresa)">{{ empresa.ativo ? 'Desativar' : 'Ativar' }}</button>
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
                <p>CNPJ {{ solicitacao.empresa.cnpj }} · {{ solicitacao.empresa.cidade }} · {{ solicitacao.empresa.estado }}</p>
                <p>Gestor: {{ solicitacao.gestor.nome }} · {{ solicitacao.gestor.email }}</p>
                <small>Recebida em {{ solicitacao.dataSolicitacao | date:'short' }}</small>
              </div>
              <div class="acoes">
                <button type="button" class="botao-primario" (click)="aprovarSolicitacao(solicitacao)">Aprovar</button>
                <button type="button" class="botao-secundario" (click)="recusarSolicitacao(solicitacao)">Recusar</button>
              </div>
            </article>
          }
        } @else {
          <p class="estado-vazio panel">Não há solicitações pendentes.</p>
        }
        @if (mensagemSolicitacao) { <p role="status">{{ mensagemSolicitacao }}</p> }
      </section>
    </main>
  `,
  styles: [`
    :host{display:block}.section-heading{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:24px}.eyebrow{color:var(--rc-green-800);font-weight:700;letter-spacing:.08em}.botao-primario,.botao-secundario{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 16px;border-radius:8px;text-decoration:none;font:inherit;font-weight:600;cursor:pointer}.botao-primario{background:var(--rc-green-800);color:white}.botao-secundario{border:1px solid #cbd5e1;background:white;color:#26352c}.panel{padding:0;overflow:hidden}.linha{display:grid;grid-template-columns:1.5fr 1.2fr .7fr auto;align-items:center;gap:16px;padding:16px 20px;border-bottom:1px solid #e5ece7}.linha:last-child{border-bottom:0}.cabecalho{font-weight:700;background:#f7faf8}.estado-vazio{padding:24px;color:#64748b}.solicitacoes{margin-top:28px}.solicitacoes h2{margin-bottom:14px}.solicitacao{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px;margin-bottom:12px}.solicitacao h3,.solicitacao p{margin:0 0 6px}.acoes{display:flex;gap:8px}.acoes button{white-space:nowrap}@media(max-width:680px){.section-heading,.solicitacao{align-items:flex-start;flex-direction:column}.linha{grid-template-columns:1fr 1fr}.cabecalho{display:none}}
  `],
})
export class EmpresasAdmin {
  private readonly empresaService = inject(EmpresaService);
  private readonly demoData = inject(DemoDataService);
  empresas: Empresa[] = [];
  mensagemSolicitacao = '';

  get solicitacoesPendentes(): DemoCompanyRequest[] {
    return this.demoData.collection('companyRequests').filter((item) => item.status === 'PENDENTE');
  }

  constructor() { this.carregarEmpresas(); }

  private carregarEmpresas(): void {
    this.empresaService.listarEmpresas().subscribe((empresas) => this.empresas = empresas);
  }

  alternarAtivo(empresa: Empresa): void {
    if (!empresa.idEmpresa) return;
    this.empresaService.atualizarEmpresa(empresa.idEmpresa, { ...empresa, ativo: !empresa.ativo })
      .subscribe(() => this.carregarEmpresas());
  }

  aprovarSolicitacao(solicitacao: DemoCompanyRequest): void {
    const empresas = this.demoData.collection('companies');
    const usuarios = this.demoData.collection('users');
    const cnpjExiste = empresas.some((item) => item.cnpj.replace(/\D/g, '') === solicitacao.empresa.cnpj.replace(/\D/g, ''));
    const emailEmpresaExiste = empresas.some((item) => item.email.toLowerCase() === solicitacao.empresa.email.toLowerCase());
    const gestorExiste = usuarios.some((item) => item.cpf.replace(/\D/g, '') === solicitacao.gestor.cpf || item.email.toLowerCase() === solicitacao.gestor.email.toLowerCase());
    if (cnpjExiste || emailEmpresaExiste || gestorExiste) {
      this.mensagemSolicitacao = 'Não foi possível aprovar: CNPJ ou e-mail empresarial, CPF ou e-mail do gestor já cadastrado.';
      return;
    }
    const idEmpresa = this.demoData.nextId('companies');
    const idUsuario = this.demoData.nextId('users');
    this.demoData.save('companies', [...empresas, { ...solicitacao.empresa, idEmpresa, ativo: true }]);
    this.demoData.save('users', [...usuarios, {
      idUsuario, idEmpresa, nome: solicitacao.gestor.nome, cpf: solicitacao.gestor.cpf,
      email: solicitacao.gestor.email, telefone: solicitacao.gestor.telefone,
      cargo: 'GESTOR', ativo: true, dataCadastro: new Date().toISOString(),
    }]);
    this.atualizarStatusSolicitacao(solicitacao, 'APROVADA');
    this.carregarEmpresas();
    this.mensagemSolicitacao = 'Solicitação aprovada; empresa e gestor cadastrados.';
  }

  recusarSolicitacao(solicitacao: DemoCompanyRequest): void {
    this.atualizarStatusSolicitacao(solicitacao, 'RECUSADA');
    this.mensagemSolicitacao = 'Solicitação recusada.';
  }

  private atualizarStatusSolicitacao(solicitacao: DemoCompanyRequest, status: DemoCompanyRequest['status']): void {
    const atualizadas = this.demoData.collection('companyRequests').map((item) =>
      item.idSolicitacao === solicitacao.idSolicitacao ? { ...item, status } : item,
    );
    this.demoData.save('companyRequests', atualizadas);
  }
}
