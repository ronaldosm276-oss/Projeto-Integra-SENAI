
import { Component } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { DebugSessionService } from './shared/debug-session.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  constructor(public auth: DebugSessionService) {}

  sair(): void {
    this.auth.endSession();
  }

  restaurarDados(): void {
    if (confirm('Deseja restaurar os dados de demonstração?')) {
      this.auth.restoreDemoEnvironment();
    }
  }
}
