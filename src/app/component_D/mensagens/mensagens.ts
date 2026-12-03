
import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, signal } from '@angular/core';

import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { MensagemDetalhada } from '../models/mensagem.model';
import { NegociacaoDetalhada } from '../models/negociacao.model';

import { MensagemService } from '../services/mensagem.service';
import { NegociacaoService } from '../services/negociacao.service';
import { DebugSessionService } from '../../shared/debug-session.service';

@Component({
  selector: 'app-mensagens',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './mensagens.html',
  styleUrl: './mensagens.css'
})
export class Mensagens implements OnInit, AfterViewChecked {

  @ViewChild('areaMensagens')
  areaMensagens?: ElementRef<HTMLDivElement>;

  private readonly mensagensState = signal<MensagemDetalhada[]>([]);
  get mensagens(): MensagemDetalhada[] { return this.mensagensState(); }
  set mensagens(value: MensagemDetalhada[]) { this.mensagensState.set(value); }

  negociacao: NegociacaoDetalhada | null = null;

  idNegociacao: number | null = null;

  // Obter os identificadores pelo serviço
  // de autenticação desenvolvido pela pessoa A.
  usuarioAtual: number | null = null;
  empresaAtual: number | null = null;

  novaMensagem: string = '';

  carregando: boolean = false;
  dadosCarregados: boolean = false;
  enviando: boolean = false;

  erro: string = '';

  private rolarAposAtualizacao: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private mensagemService: MensagemService,
    private negociacaoService: NegociacaoService,
    private session: DebugSessionService
  ) {
    this.usuarioAtual = this.session.session()?.userId ?? null;
    this.empresaAtual = this.session.session()?.companyId ?? null;
  }

  ngOnInit(): void {

    // Obtém o ID da negociação pela URL.
    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!Number.isSafeInteger(id) || id <= 0) {
      this.erro = 'Negociação inválida.';
      return;
    }

    this.idNegociacao = id;

    this.carregarNegociacao();
    this.carregarMensagens();
  }

  // Rola o chat até a última mensagem após a renderização.
  ngAfterViewChecked(): void {

    if (
      this.rolarAposAtualizacao &&
      this.areaMensagens
    ) {

      const elemento = this.areaMensagens.nativeElement;

      elemento.scrollTop = elemento.scrollHeight;

      this.rolarAposAtualizacao = false;
    }
  }

  // Consulta os dados da negociação.
  carregarNegociacao(): void {

    if (
      this.idNegociacao === null
    ) {
      return;
    }

    this.negociacaoService
      .buscarPorId(this.idNegociacao)
      .subscribe({

        next: (dados) => {
          this.negociacao = dados;
        },

        error: (erro: Error) => {
          this.negociacao = null;
          this.erro = erro.message || 'Não foi possível carregar a negociação.';
        }

      });
  }

  // Identifica a outra empresa participante.
  get nomeEmpresa(): string {

    if (!this.negociacao || this.empresaAtual === null) {
      return 'Empresa participante';
    }

    if (
      this.negociacao.id_empresa_anunciante ===
      this.empresaAtual
    ) {
      return this.negociacao.empresa_solicitante;
    }

    if (
      this.negociacao.id_empresa_solicitante ===
      this.empresaAtual
    ) {
      return this.negociacao.empresa_anunciante;
    }

    return 'Empresa participante';
  }

  // Consulta as mensagens cadastradas.
  carregarMensagens(): void {

    if (
      this.idNegociacao === null ||
      this.carregando ||
      this.enviando
    ) {
      return;
    }

    this.carregando = true;
    this.erro = '';

    this.mensagemService
      .listarPorNegociacao(this.idNegociacao)
      .subscribe({

        next: (dados) => {

          this.mensagens = dados.sort((a, b) =>
            new Date(a.data_envio).getTime() -
            new Date(b.data_envio).getTime()
          );

          this.carregando = false;
          this.dadosCarregados = true;
          this.rolarAposAtualizacao = true;
        },

        error: (erro: Error) => {
          this.erro = erro.message || 'Não foi possível carregar as mensagens.';
          this.carregando = false;
        }

      });
  }

  // Verifica se a mensagem pertence ao usuário atual.
  mensagemPropria(mensagem: MensagemDetalhada): boolean {

    return this.usuarioAtual !== null &&
      mensagem.id_usuario === this.usuarioAtual;
  }

  // Verifica se o usuário pode utilizar o campo de envio.
  get podeEscrever(): boolean {

    return this.usuarioAtual !== null &&
      this.idNegociacao !== null &&
      this.dadosCarregados &&
      !this.enviando &&
      !this.carregando;
  }

  // Verifica se existe uma mensagem válida para envio.
  get podeEnviar(): boolean {

    return this.podeEscrever &&
      this.novaMensagem.trim().length > 0;
  }

  // Envia a mensagem ao backend.
  enviarMensagem(): void {

    if (!this.podeEnviar || this.idNegociacao === null) {
      return;
    }

    const texto = this.novaMensagem.trim();

    this.enviando = true;
    this.erro = '';

    this.mensagemService
      .enviar(this.idNegociacao, texto)
      .subscribe({

        next: (mensagem) => {

          // Adiciona apenas a mensagem confirmada pela API.
          this.mensagens = [
            ...this.mensagens,
            mensagem
          ];

          this.novaMensagem = '';
          this.enviando = false;
          this.rolarAposAtualizacao = true;
        },

        error: (erro: Error) => {

          this.erro = erro.message || 'Não foi possível enviar a mensagem.';
          this.enviando = false;
        }

      });
  }
}
