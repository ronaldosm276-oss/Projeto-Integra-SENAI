import { AnuncioDetalhado } from '../models/anuncio.model';
import { AnuncioService } from '../services/anuncio.service';
import { switchMap, catchError, of } from 'rxjs';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { AuthService } from '../../component_A/services/auth.service';
import { NegociacaoService } from '../../component_D/services/negociacao.service';
import type { FormaPagamento, NovaNegociacao } from '../../component_D/models/negociacao.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-detalhe-anuncio',
  imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe, ReactiveFormsModule],
  templateUrl: './detalhe-anuncio.html',
  styleUrl: './detalhe-anuncio.css',
})
export class DetalheAnuncio {
  private readonly route = inject(ActivatedRoute);
  private readonly anuncioService = inject(AnuncioService);
  private readonly session = inject(AuthService);
  private readonly negociacaoService = inject(NegociacaoService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  protected readonly id = signal(Number(this.route.snapshot.paramMap.get('id')));
  protected readonly anuncio = signal<AnuncioDetalhado | null>(null);
  protected readonly erroConsulta = signal('');
  protected readonly carregando = signal(true);
  protected readonly mensagemNegociacao = signal('');
  protected readonly erroNegociacao = signal('');
  protected readonly formasPagamento: FormaPagamento[] = ['PIX', 'BOLETO', 'CRÉDITO', 'DÉBITO'];
  protected readonly pedidoForm = this.fb.group({
    quantidade: this.fb.nonNullable.control(1, [Validators.required, Validators.min(0.01)]),
    valor: this.fb.control<number | null>(null, [Validators.min(0)]),
    forma: this.fb.control<FormaPagamento | null>(null),
  });
  protected get disponivel(): number {
    return this.anuncio()?.quantidadeDisponivel ?? 0;
  }
  protected get sessaoAtual() {
    return this.session.usuario();
  }
  protected get podeSolicitar(): boolean {
    const sessao = this.session.usuario();
    const vendedor = this.empresa();
    const item = this.anuncio();
    return (
      !!item &&
      !!vendedor &&
      !!sessao &&
      sessao.cargo === 'GESTOR' &&
      sessao.idEmpresa !== null &&
      sessao.idEmpresa !== vendedor.idEmpresa &&
      item.status === 'ATIVO' &&
      this.disponivel > 0
    );
  }
  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          this.id.set(id);
          this.anuncio.set(null);
          this.erroConsulta.set('');
          this.carregando.set(true);
          if (!Number.isSafeInteger(id) || id <= 0) {
            this.erroConsulta.set('Anúncio inválido.');
            return of(null);
          }
          return this.anuncioService.buscarPorId(id).pipe(
            catchError(() => {
              this.erroConsulta.set('Não foi possível carregar o anúncio.');
              return of(null);
            }),
          );
        }),
      )
      .subscribe((item) => {
        this.anuncio.set(item);
        this.carregando.set(false);
      });
  }
  protected residuo() {
    return this.anuncio()?.residuo;
  }
  protected lote() {
    return this.anuncio()?.lote;
  }
  protected empresa() {
    return this.anuncio()?.empresa;
  }
  protected imagemUrl(): string | null {
    return this.anuncio()?.imagemUrl ?? null;
  }

  protected solicitarNegociacao(): void {
    this.pedidoForm.markAllAsTouched();
    if (this.pedidoForm.invalid || !this.podeSolicitar) return;
    const item = this.anuncio();
    if (!item) return;
    const valor = this.pedidoForm.getRawValue();
    const dados: NovaNegociacao = {
      id_anuncio: item.idAnuncio,
      quantidade_solicitada: Number(valor.quantidade),
      valor_negociado: valor.valor,
      forma_pagamento: valor.forma,
    };
    this.erroNegociacao.set('');
    this.negociacaoService.criar(dados).subscribe({
      next: (negociacao) => {
        this.mensagemNegociacao.set('Solicitação de negociação registrada.');
        void this.router.navigateByUrl(`/negociacoes/${negociacao.id_negociacao}`);
      },
      error: (erro: Error) =>
        this.erroNegociacao.set(erro.message || 'Não foi possível solicitar a negociação.'),
    });
  }
}
