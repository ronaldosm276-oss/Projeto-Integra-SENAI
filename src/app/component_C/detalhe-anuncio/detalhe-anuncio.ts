import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { DemoDataService } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';
import { NegociacaoService } from '../../component_D/services/negociacao.service';
import type { FormaPagamento, NovaNegociacao } from '../../component_D/models/negociacao.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({ selector: 'app-detalhe-anuncio', imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe, ReactiveFormsModule], templateUrl: './detalhe-anuncio.html', styleUrl: './detalhe-anuncio.css' })
export class DetalheAnuncio {
  private readonly route = inject(ActivatedRoute);
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);
  private readonly negociacaoService = inject(NegociacaoService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  protected readonly id = signal(Number(this.route.snapshot.paramMap.get('id')));
  protected readonly anuncio = computed(() => this.data.collection('listings').find((item) => item.idAnuncio === this.id()));
  protected readonly mensagemNegociacao = signal('');
  protected readonly erroNegociacao = signal('');
  protected readonly formasPagamento: FormaPagamento[] = ['PIX', 'BOLETO', 'CRÉDITO', 'DÉBITO'];
  protected readonly pedidoForm = this.fb.group({
    quantidade: this.fb.nonNullable.control(1, [Validators.required, Validators.min(0.01)]),
    valor: this.fb.control<number | null>(null, [Validators.min(0)]),
    forma: this.fb.control<FormaPagamento | null>(null),
  });
  protected get disponivel(): number { const item = this.anuncio(); return item ? this.data.disponivelNoAnuncio(item.idAnuncio) : 0; }
  protected get sessaoAtual() { return this.session.session(); }
  protected get podeSolicitar(): boolean {
    const sessao = this.session.session();
    const vendedor = this.empresa();
    const item = this.anuncio();
    return !!item && !!vendedor && !!sessao && sessao.cargo === 'GESTOR' && sessao.companyId !== null &&
      sessao.companyId !== vendedor.idEmpresa && this.data.anuncioVigente(item) && this.disponivel > 0;
  }
  constructor() { this.route.paramMap.subscribe((params) => this.id.set(Number(params.get('id')))); }
  protected residuo() { const a = this.anuncio(); return a ? this.data.wasteForListing(a) : undefined; }
  protected lote() { const a = this.anuncio(); return a ? this.data.collection('batches').find((item) => item.idLote === a.idLote) : undefined; }
  protected empresa() { const a = this.anuncio(); return a ? this.data.companyForListing(a) : undefined; }
  protected imagemUrl(): string | null { const waste = this.residuo(); const img = waste && this.data.collection('images').find((item) => item.idResiduo === waste.idResiduo); return img ? this.data.imagePreview(img.idImagem) : null; }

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
      error: (erro: Error) => this.erroNegociacao.set(erro.message || 'Não foi possível solicitar a negociação.'),
    });
  }
}
