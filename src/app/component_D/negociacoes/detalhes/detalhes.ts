import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../component_A/services/auth.service';

import {
  FormaPagamento,
  NegociacaoDetalhada,
  StatusNegociacao,
} from '../../models/negociacao.model';
import { ItemNegociacao } from '../../models/item-negociacao.model';
import { NegociacaoService } from '../../services/negociacao.service';

@Component({
  selector: 'app-detalhes',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, FormsModule, RouterLink],
  templateUrl: './detalhes.html',
  styleUrl: './detalhes.css',
})
export class Detalhes implements OnInit {
  negociacao: NegociacaoDetalhada | null = null;

  idNegociacao: number | null = null;

  private readonly carregandoState = signal<boolean>(false);
  get carregando(): boolean {
    return this.carregandoState();
  }
  set carregando(valor: boolean) {
    this.carregandoState.set(valor);
  }
  private readonly erroState = signal<string>('');
  get erro(): string {
    return this.erroState();
  }
  set erro(valor: string) {
    this.erroState.set(valor);
  }
  private readonly erroAcaoState = signal<string>('');
  get erroAcao(): string {
    return this.erroAcaoState();
  }
  set erroAcao(valor: string) {
    this.erroAcaoState.set(valor);
  }
  private readonly itensState = signal<ItemNegociacao[]>([]);
  get itens(): ItemNegociacao[] {
    return this.itensState();
  }
  set itens(value: ItemNegociacao[]) {
    this.itensState.set(value);
  }
  valorPagamento: number | null = null;
  formaPagamento: FormaPagamento | null = null;
  private readonly salvandoState = signal<boolean>(false);
  get salvando(): boolean {
    return this.salvandoState();
  }
  set salvando(valor: boolean) {
    this.salvandoState.set(valor);
  }
  readonly formasPagamento: FormaPagamento[] = ['PIX', 'BOLETO', 'CRÉDITO', 'DÉBITO'];

  constructor(
    private route: ActivatedRoute,
    private negociacaoService: NegociacaoService,
    private session: AuthService,
  ) {}

  ngOnInit(): void {
    // Obtém o ID da negociação através da rota.
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isSafeInteger(id) || id <= 0) {
      this.erro = 'Negociação inválida.';
      return;
    }

    this.idNegociacao = id;

    this.carregarNegociacao();
  }

  // Consulta os detalhes da negociação.
  carregarNegociacao(): void {
    if (this.idNegociacao === null) {
      return;
    }

    this.carregando = true;
    this.erro = '';

    this.negociacaoService.buscarPorId(this.idNegociacao).subscribe({
      next: (dados) => {
        this.negociacao = dados;
        this.valorPagamento = dados.valor_negociado;
        this.formaPagamento = dados.forma_pagamento;
        this.carregando = false;
        this.carregarItens();
      },

      error: (erro: Error) => {
        this.erro = erro.message || 'Não foi possível carregar a negociação.';
        this.carregando = false;
      },
    });
  }

  private carregarItens(): void {
    if (this.idNegociacao === null) return;
    this.negociacaoService.itens(this.idNegociacao).subscribe({
      next: (itens) => (this.itens = itens),
      error: (erro: Error) =>
        (this.erro = erro.message || 'Não foi possível carregar os itens da negociação.'),
    });
  }

  nomeDoLote(idLote: number): string {
    const item = this.itens.find((i) => i.id_lote === idLote);
    return `Lote #${idLote}${item?.nome_residuo ? ' · ' + item.nome_residuo : ''}`;
  }

  get minhaEmpresaEhAnunciante(): boolean {
    return (
      !!this.negociacao &&
      this.session.usuario()?.idEmpresa === this.negociacao.id_empresa_anunciante
    );
  }

  get euConfirmei(): boolean {
    return !!(this.minhaEmpresaEhAnunciante
      ? this.negociacao?.confirmacao_anunciante
      : this.negociacao?.confirmacao_solicitante);
  }

  get outraConfirmou(): boolean {
    return !!(this.minhaEmpresaEhAnunciante
      ? this.negociacao?.confirmacao_solicitante
      : this.negociacao?.confirmacao_anunciante);
  }

  get participa(): boolean {
    const empresaId = this.session.usuario()?.idEmpresa;
    return (
      !!this.negociacao &&
      empresaId !== null &&
      empresaId !== undefined &&
      (empresaId === this.negociacao.id_empresa_anunciante ||
        empresaId === this.negociacao.id_empresa_solicitante)
    );
  }

  get podeEditarPagamento(): boolean {
    return (
      this.participa && !!this.negociacao && ['PENDENTE', 'ACEITA'].includes(this.negociacao.status)
    );
  }

  salvarPagamento(): void {
    if (this.idNegociacao === null || !this.podeEditarPagamento || this.salvando) return;
    this.salvando = true;
    this.erroAcao = '';
    this.negociacaoService
      .definirPagamento(this.idNegociacao, this.valorPagamento, this.formaPagamento)
      .subscribe({
        next: () => {
          this.salvando = false;
          this.carregarNegociacao();
        },
        error: (erro: Error) => {
          this.erroAcao = erro.message || 'Não foi possível atualizar o pagamento.';
          this.salvando = false;
        },
      });
  }

  atualizarStatus(status: StatusNegociacao): void {
    if (this.idNegociacao === null || this.salvando) return;
    this.salvando = true;
    this.erroAcao = '';
    this.negociacaoService.atualizarStatus(this.idNegociacao, status).subscribe({
      next: () => {
        this.salvando = false;
        this.carregarNegociacao();
      },
      error: (erro: Error) => {
        this.erroAcao = erro.message || 'Não foi possível alterar a negociação.';
        this.salvando = false;
      },
    });
  }
}