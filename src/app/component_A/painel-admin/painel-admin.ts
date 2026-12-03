import { Component, inject, signal } from '@angular/core';
import { PainelService } from '../services/painel.service';
import { PainelAdminDados } from '../models/painel.model';

@Component({
  selector: 'app-painel-admin',
  standalone: true,
  template: `
    <main class="page">
      <header class="section-heading">
        <div>
          <p class="eyebrow">ADMINISTRAÇÃO DA PLATAFORMA</p>
          <h1>Painel administrativo</h1>
          <p>Visão geral dos registros da plataforma.</p>
        </div>
      </header>
      <section class="admin-grid" aria-label="Indicadores">
        <article class="panel">
          <span>Empresas</span><strong>{{ dados()?.empresas ?? '—' }}</strong>
        </article>
        <article class="panel">
          <span>Usuários</span><strong>{{ dados()?.usuarios ?? '—' }}</strong>
        </article>
        <article class="panel">
          <span>Anúncios ativos</span><strong>{{ dados()?.anuncios ?? '—' }}</strong>
        </article>
        <article class="panel">
          <span>Negociações</span><strong>{{ dados()?.negociacoes ?? '—' }}</strong>
        </article>
      </section>
      @if (erro()) {
        <p role="alert">{{ erro() }}</p>
      }
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .eyebrow {
        color: var(--rc-green-800);
        font-weight: 700;
        letter-spacing: 0.08em;
      }
      .admin-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 16px;
      }
      .admin-grid article {
        display: grid;
        gap: 12px;
      }
      .admin-grid strong {
        font-size: 2rem;
        color: var(--rc-green-800);
      }
      @media (max-width: 720px) {
        .admin-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 420px) {
        .admin-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class PainelAdmin {
  private readonly service = inject(PainelService);
  readonly dados = signal<PainelAdminDados | null>(null);
  readonly erro = signal('');
  constructor() {
    this.service
      .admin()
      .subscribe({
        next: (dados) => this.dados.set(dados),
        error: () => this.erro.set('Não foi possível carregar o painel.'),
      });
  }
}
