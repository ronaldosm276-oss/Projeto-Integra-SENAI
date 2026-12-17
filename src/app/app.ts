import { Component, signal } from '@angular/core';

import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './component_A/services/auth.service';

@Component({
  selector: 'app-root',

  imports: [RouterLink, RouterLinkActive, RouterOutlet],

  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly erro = signal('');

  constructor(public auth: AuthService) {
    this.auth.recuperarSessao().subscribe({
      error: () => {
        /* Visitante sem sessão. */
      },
    });
  }

  // ==========================================
  // ENCERRAR SESSÃO
  // ==========================================

  sair(): void {
    this.erro.set('');

    this.auth.sair().subscribe({
      error: () => {
        this.erro.set('Não foi possível encerrar a sessão. Tente novamente.');
      },
    });
  }
}
