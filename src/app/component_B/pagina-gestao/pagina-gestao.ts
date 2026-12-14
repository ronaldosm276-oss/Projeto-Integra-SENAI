import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Casca sem navegação própria; os módulos usam o shell global. */
@Component({
  selector: 'app-pagina-gestao',
  imports: [RouterOutlet],
  templateUrl: './pagina-gestao.html',
  styleUrl: './pagina-gestao.css',
})
export class PaginaGestao {}
