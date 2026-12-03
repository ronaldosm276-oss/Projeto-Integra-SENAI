import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  senha = '';
  readonly mensagem = signal('');
  readonly carregando = signal(false);
  constructor(
    private auth: AuthService,
    private router: Router,
  ) {}
  entrar(): void {
    if (!this.email.trim() || !this.senha || this.carregando()) return;
    this.mensagem.set('');
    this.carregando.set(true);
    this.auth.login(this.email.trim(), this.senha).subscribe({
      next: (usuario) => {
        this.carregando.set(false);
        this.senha = '';
        void this.router.navigateByUrl(this.auth.paginaInicial(usuario.cargo));
      },
      error: () => {
        this.carregando.set(false);
        this.mensagem.set(
          'Não foi possível entrar. Verifique suas credenciais e a conexão com a API.',
        );
      },
    });
  }
}
