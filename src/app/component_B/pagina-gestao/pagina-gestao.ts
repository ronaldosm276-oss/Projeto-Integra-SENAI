import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { descreverTotais, somarTotais } from '../models/unidade.model';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { AvisoService } from '../services/aviso.service';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';

/**
 * PÁGINA PRINCIPAL (casca)
 * Só cuida do que é comum às três abas: título, cartões de resumo,
 * menu de abas e a mensagem de aviso. O conteúdo de cada aba é uma
 * ROTA FILHA, mostrada no <router-outlet />:
 *   /gestao-residuos/residuos        → Residuos
 *   /gestao-residuos/armazenamentos  → Armazenamentos
 *   /gestao-residuos/lotes           → Lote
 */
@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-pagina-gestao',
  styleUrl: './pagina-gestao.css',
  templateUrl: './pagina-gestao.html',
})
export class PaginaGestao {
  // ===== BLOCO 1: dados (vêm dos services) =====
  private readonly avisoService = inject(AvisoService);
  protected readonly residuos = inject(ResiduoService).residuos;
  protected readonly armazenamentos = inject(ArmazenamentoService).armazenamentos;
  protected readonly lotes = inject(LoteService).lotes;

  // ===== BLOCO 2: estado da tela =====
  protected readonly aviso = this.avisoService.aviso;

  // ===== BLOCO 3: valores calculados =====
  protected readonly totalGeral = computed(() => descreverTotais(somarTotais(this.residuos())));

  // ===== BLOCO 4: reações =====
  constructor() {
    // some a mensagem de aviso sempre que a pessoa vai para outra aba
    inject(Router)
      .events.pipe(
        filter((evento) => evento instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.avisoService.limpar());
  }
}
