import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  senha = '';
  mensagem = '';

  entrar(): void {
    this.mensagem = 'A autenticação aguarda o endpoint de login da API. As credenciais não foram enviadas nem armazenadas.';
  }
}
