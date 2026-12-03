import { Component, inject } from '@angular/core';
import { DemoDataService } from '../../shared/demo-data.service';

@Component({ selector: 'app-painel-admin', standalone: true, template: `
  <main class="page">
    <header class="section-heading"><div><p class="eyebrow">ADMINISTRAÇÃO DA PLATAFORMA</p><h1>Painel administrativo</h1><p>Visão geral dos registros da plataforma.</p></div></header>
    <section class="admin-grid" aria-label="Indicadores">
      <article class="panel"><span>Empresas</span><strong>{{ empresas }}</strong></article>
      <article class="panel"><span>Usuários</span><strong>{{ usuarios }}</strong></article>
      <article class="panel"><span>Anúncios ativos</span><strong>{{ anuncios }}</strong></article>
      <article class="panel"><span>Negociações</span><strong>{{ negociacoes }}</strong></article>
    </section>
    <p class="notice">Os indicadores mostram os registros deste ambiente de demonstração.</p>
  </main>
`, styles: [`:host{display:block}.eyebrow{color:var(--rc-green-800);font-weight:700;letter-spacing:.08em}.admin-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.admin-grid article{display:grid;gap:12px}.admin-grid strong{font-size:2rem;color:var(--rc-green-800)}@media(max-width:720px){.admin-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:420px){.admin-grid{grid-template-columns:1fr}}`] })
export class PainelAdmin {
  private readonly data = inject(DemoDataService);
  get empresas(): number { return this.data.collection('companies').length; }
  get usuarios(): number { return this.data.collection('users').length; }
  get anuncios(): number { return this.data.collection('listings').filter((item) => item.status === 'ATIVO').length; }
  get negociacoes(): number { return this.data.collection('negotiations').length; }
}
