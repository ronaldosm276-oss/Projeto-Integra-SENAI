import { Component, computed, inject, signal } from '@angular/core';

import { descreverTotais, somarTotais } from '../models/unidade.model';
import { Armazenamentos } from '../armazenamentos/armazenamentos';
import { Lote } from '../lote/lote';
import { Residuos } from '../residuos/residuos';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { AvisoService } from '../services/aviso.service';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';

type Aba = 'residuos' | 'armazenamentos' | 'lotes';

/**
 * PÁGINA PRINCIPAL (casca)
 * Só cuida do que é comum às três abas: título, cartões de resumo,
 * menu de abas e a mensagem de aviso. O conteúdo de cada aba fica em
 * seu próprio componente: Residuos, Armazenamentos e Lote.
 */
@Component({
  imports: [Residuos, Armazenamentos, Lote],
  selector: 'app-pagina-gestao',
  styleUrl: './pagina-gestao.css',
  templateUrl: './pagina-gestao.html',
})
export class PaginaGestao {
  // ===== Dados (vêm dos services) =====
  private readonly avisoService = inject(AvisoService);
  protected readonly residuos = inject(ResiduoService).residuos;
  protected readonly armazenamentos = inject(ArmazenamentoService).armazenamentos;
  protected readonly lotes = inject(LoteService).lotes;

  // ===== estado da tela =====
  protected readonly aba = signal<Aba>('residuos');
  protected readonly aviso = this.avisoService.aviso;

  // ===== valores calculados =====
  protected readonly totalGeral = computed(() => descreverTotais(somarTotais(this.residuos())));

  // ===== Ações =====
  protected trocarAba(aba: Aba): void {
    this.aba.set(aba);
    this.avisoService.limpar();
  }
}
