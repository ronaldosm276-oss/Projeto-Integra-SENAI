import {
  Component,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  // DADOS DE ACESSO

  credenciais = {
    email: '',
    senha: '',
  };

  // CONTROLE DA INTERFACE

  mostrarSenha = false;
  carregando = false;

  mensagemErro = '';
  mensagemSucesso = '';

  // ==========================================
  // VALIDAÇÃO DO E-MAIL
  // ==========================================

  get emailValido(): boolean {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      this.credenciais.email.trim()
    );
  }

  // ==========================================
  // VALIDAÇÃO DO FORMULÁRIO
  // ==========================================

  get formularioValido(): boolean {

    return this.emailValido &&
      this.credenciais.senha.length > 0;
  }

  // ==========================================
  // MOSTRAR OU OCULTAR SENHA
  // ==========================================

  alternarSenha(): void {

    this.mostrarSenha = !this.mostrarSenha;
  }

  // ==========================================
  // LIMPAR MENSAGENS
  // ==========================================

  limparMensagens(): void {

    this.mensagemErro = '';
    this.mensagemSucesso = '';
  }

  // ==========================================
  // REALIZAR LOGIN
  // ==========================================

  entrar(): void {

    if (this.carregando) {
      return;
    }

    this.limparMensagens();

    if (!this.emailValido) {

      this.mensagemErro = 'Informe um e-mail válido.';

      return;
    }

    if (!this.credenciais.senha) {

      this.mensagemErro = 'Informe sua senha.';

      return;
    }

    this.carregando = true;

    const email = this.credenciais.email.trim().toLowerCase();

    const senha = this.credenciais.senha;

    this.authService.login(email, senha)
      .pipe(
        finalize(() => {

          this.carregando = false;

          this.cdr.markForCheck();

        })
      )
      .subscribe({

        next: (usuario) => {

          this.mensagemSucesso =
            'Login realizado com sucesso!';

          this.credenciais.senha = '';

          const destino =
            this.authService.paginaInicial(usuario.cargo);

          void this.router.navigate([destino]);

        },

        error: (erro) => {

          if (erro.status === 0) {

            this.mensagemErro =
              'Não foi possível conectar ao servidor.';

          } else if (erro.status === 401) {

            this.mensagemErro =
              'E-mail ou senha incorretos.';

          } else if (erro.status === 403) {

            this.mensagemErro =
              erro.error?.mensagem ||
              'Você não possui autorização de acesso.';

          } else if (erro.status === 400) {

            this.mensagemErro =
              'Verifique os dados informados.';

          } else {

            this.mensagemErro =
              erro.error?.mensagem ||
              'Não foi possível realizar o login.';

          }

          this.cdr.markForCheck();

        }

      });
  }

  // ==========================================
  // RECUPERAÇÃO DE SENHA
  // ==========================================

  recuperarSenha(): void {

    this.limparMensagens();

    this.mensagemErro =
      'A recuperação de senha ainda não está disponível.';
  }
}