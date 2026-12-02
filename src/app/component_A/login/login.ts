import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly router = inject(Router);

  // Dados de acesso
  credenciais = {
    email: '',
    senha: '',
  };

  // Controle da interface
  mostrarSenha = false;
  carregando = false;

  mensagemErro = '';
  mensagemSucesso = '';

  // ==========================================
  // VALIDAÇÃO DO E-MAIL
  // ==========================================

  get emailValido(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.credenciais.email.trim());
  }

  // ==========================================
  // VALIDAÇÃO DO FORMULÁRIO
  // ==========================================

  get formularioValido(): boolean {
    return this.emailValido && this.credenciais.senha.length > 0;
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
    this.limparMensagens();

    if (!this.emailValido) {
      this.mensagemErro = 'Informe um e-mail válido.';
      return;
    }

    if (!this.credenciais.senha) {
      this.mensagemErro = 'Informe sua senha.';
      return;
    }

    this.carregando = false;

    const email = this.credenciais.email.trim().toLowerCase();

    const senha = this.credenciais.senha;

    // LOGIN SIMULADO DO GESTOR
    if (email === 'gestor@exemplo.com' && senha === 'Gestor@123') {
      this.credenciais.senha = '';

      this.router.navigate(['/gestor/usuarios']);

      return;
    }

    // LOGIN SIMULADO DO FUNCIONÁRIO
    if (email === 'funcionario@exemplo.com' && senha === 'Funcionario@123') {
      this.mensagemSucesso =
        'Login realizado com sucesso! O painel do funcionário ainda será desenvolvido.';

      this.credenciais.senha = '';

      return;
    }

    // CREDENCIAIS INCORRETAS
    this.mensagemErro = 'E-mail ou senha incorretos.';
  }

  // ==========================================
  // RECUPERAÇÃO DE SENHA
  // ==========================================

  recuperarSenha(): void {
    this.limparMensagens();

    this.mensagemErro = 'A recuperação de senha ainda não está disponível.';
  }
}
