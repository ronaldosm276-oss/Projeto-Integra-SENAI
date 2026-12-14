import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { PainelService } from '../services/painel.service';
import { PainelGestorDados } from '../models/painel.model';

@Component({
  selector: 'app-painel-gestor',
  imports: [DatePipe],
  templateUrl: './painel-gestor.html',
  styleUrl: './painel-gestor.css',
})
export class PainelGestor {
  private readonly auth = inject(AuthService);
  private readonly service = inject(PainelService);
  protected readonly dataAtual = signal(new Date());
  protected readonly dados = signal<PainelGestorDados | null>(null);
  protected readonly erro = signal('');
  constructor() {
    this.service
      .gestor()
      .subscribe({
        next: (dados) => this.dados.set(dados),
        error: () => this.erro.set('Não foi possível carregar o painel.'),
      });
  }
  protected get gestor() {
    return {
      nome: this.auth.usuario()?.nome ?? '',
      empresa: this.auth.usuario()?.nomeEmpresa ?? '',
    };
  }
  protected get indicadores() {
    return this.dados()?.indicadores ?? [];
  }
  protected get movimentacoes() {
    return this.dados()?.movimentacoes ?? [];
  }
  protected get atividades() {
    return this.dados()?.atividades ?? [];
  }
  protected get topoEscala(): number {
    return Math.max(
      4,
      Math.ceil(Math.max(0, ...this.movimentacoes.map((m) => m.quantidade)) / 4) * 4,
    );
  }
  protected get escala(): number[] {
    const t = this.topoEscala;
    return [t, t * 0.75, t * 0.5, t * 0.25, 0];
  }
  protected altura(q: number): number {
    return (q / this.topoEscala) * 100;
  }
}
