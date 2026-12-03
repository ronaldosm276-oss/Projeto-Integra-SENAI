import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `<main class="not-found"><p>404</p><h1>Página não encontrada</h1><a routerLink="/login">Voltar ao início</a></main>`,
  styles: [`.not-found{max-width:640px;margin:12vh auto;padding:40px;text-align:center;color:#183126}.not-found p{color:#087d42;font-size:14px;font-weight:700;letter-spacing:.14em}.not-found h1{font-size:clamp(28px,5vw,40px)}.not-found a{display:inline-flex;margin-top:16px;padding:12px 18px;border-radius:8px;color:white;background:#087d42;text-decoration:none}`],
})
export class NotFound {}
