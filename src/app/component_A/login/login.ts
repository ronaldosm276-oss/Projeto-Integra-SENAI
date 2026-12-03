import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DebugSessionService } from '../../shared/debug-session.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly session = inject(DebugSessionService);
  email = '';
  senha = '';
  mensagem = '';

  entrar(): void {
    if (!this.email.trim() || !this.senha) { this.mensagem = 'Informe seu e-mail e senha.'; return; }
    if (!this.session.enterWithEmail(this.email)) this.mensagem = 'E-mail não encontrado ou usuário inativo.';
  }
}
