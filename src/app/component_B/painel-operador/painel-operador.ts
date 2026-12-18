
import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { AuthService } from '../../component_A/services/auth.service';
import { Residuo } from '../models/residuo.model';
import { Armazenamento } from '../models/armazenamento.model';
import { ResiduoService } from '../services/residuo.service';
import { ArmazenamentoService } from '../services/armazenamento.service';


@Component({
  selector: 'app-painel-operador',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './painel-operador.html',
  styleUrl: './painel-operador.css',
})
export class PainelOperador {
  private readonly auth = inject(AuthService);
  private readonly residuoService = inject(ResiduoService);
  private readonly armazenamentoService = inject(ArmazenamentoService);

  protected readonly hoje = new Date();

  protected readonly operador = computed(() => this.auth.usuario());

  protected readonly residuos = signal<Residuo[]>([]);
  protected readonly locais = signal<Armazenamento[]>([]);

  protected readonly carregando = signal(true);
  protected readonly erro = signal('');

  protected readonly totalResiduos = computed(
    () => this.residuos().length
  );

  protected readonly residuosAtivos = computed(
    () => this.residuos().filter((residuo) => residuo.ativo).length
  );

  protected readonly residuosInativos = computed(
    () => this.residuos().filter((residuo) => !residuo.ativo).length
  );

  protected readonly locaisAtivos = computed(
    () => this.locais().filter((local) => local.ativo).length
  );

  protected readonly residuosRecentes = computed(() =>
    [...this.residuos()]
      .sort(
        (a, b) =>
          new Date(b.dataCadastro).getTime() -
          new Date(a.dataCadastro).getTime()
      )
      .slice(0, 5)
  );

  protected readonly podeAnunciar = computed(
    () => this.auth.podeAnunciar()
  );

  constructor() {
    this.carregarDados();
  }

  protected carregarDados(): void {
    this.carregando.set(true);
    this.erro.set('');

    forkJoin({
      residuos: this.residuoService.listar(true),
      locais: this.armazenamentoService.listar(),
    }).subscribe({
      next: ({ residuos, locais }) => {
        this.residuos.set(residuos);
        this.locais.set(locais);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(
          'Não foi possível carregar os dados da empresa. Verifique a conexão com a API.'
        );
        this.carregando.set(false);
      },
    });
  }
}
