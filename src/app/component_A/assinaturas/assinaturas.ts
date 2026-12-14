import { Component } from '@angular/core';

@Component({
  selector: 'app-assinaturas',
  standalone: true,
  template: `
    <main class="page">
      <header class="section-heading">
        <div>
          <p class="eyebrow">ADMINISTRAÇÃO DA PLATAFORMA</p>
          <h1>Assinaturas</h1>
          <p>Este espaço poderá reunir a gestão das assinaturas das empresas.</p>
        </div>
      </header>
      <section class="panel" aria-label="Informações sobre assinaturas">
        <p>A gestão de assinaturas é opcional e ainda não foi implementada.</p>
      </section>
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
      .panel {
        max-width: 720px;
      }
    `,
  ],
})
export class Assinaturas {}
