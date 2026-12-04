import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { DestinacaoDetalhada } from '../models/destinacao.model';
import { DestinacaoService } from '../services/destinacao.service';
import { NegociacaoService } from '../services/negociacao.service';
import { AuthService } from '../../component_A/services/auth.service';
import { NegociacaoDetalhada } from '../models/negociacao.model';
import { Destinacao } from '../models/destinacao.model';

@Component({
  selector: 'app-destinacoes',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './destinacoes.html',
  styleUrl: './destinacoes.css',
})
export class Destinacoes implements OnInit {
  private readonly destinacoesState = signal<DestinacaoDetalhada[]>([]);
  get destinacoes(): DestinacaoDetalhada[] {
    return this.destinacoesState();
  }
  set destinacoes(value: DestinacaoDetalhada[]) {
    this.destinacoesState.set(value);
  }

  pesquisa: string = '';
  tipoSelecionado: string = '';

  private readonly carregandoState = signal<boolean>(false);
  get carregando(): boolean {
    return this.carregandoState();
  }
  set carregando(valor: boolean) {
    this.carregandoState.set(valor);
  }
  private readonly dadosCarregadosState = signal<boolean>(false);
  get dadosCarregados(): boolean {
    return this.dadosCarregadosState();
  }
  set dadosCarregados(valor: boolean) {
    this.dadosCarregadosState.set(valor);
  }
  private readonly erroState = signal<string>('');
  get erro(): string {
    return this.erroState();
  }
  set erro(valor: string) {
    this.erroState.set(valor);
  }

  destinacaoExpandida: number | null = null;
  private readonly negociacoesConcluidasState = signal<NegociacaoDetalhada[]>([]);
  get negociacoesConcluidas(): NegociacaoDetalhada[] {
    return this.negociacoesConcluidasState();
  }
  set negociacoesConcluidas(value: NegociacaoDetalhada[]) {
    this.negociacoesConcluidasState.set(value);
  }
  idNegociacaoSelecionada: number | null = null;
  tipoNova: Destinacao['tipo_destinacao'] = 'RECICLAGEM';
  dataNova = new Date().toISOString().slice(0, 10);
  minhaEmpresaRemetente = true;
  private readonly mensagemFormularioState = signal<string>('');
  get mensagemFormulario(): string {
    return this.mensagemFormularioState();
  }
  set mensagemFormulario(valor: string) {
    this.mensagemFormularioState.set(valor);
  }

  constructor(
    private destinacaoService: DestinacaoService,
    private negociacaoService: NegociacaoService,
    private session: AuthService,
  ) {}

  ngOnInit(): void {
    this.carregarDestinacoes();
    this.carregarNegociacoesConcluidas();
  }

  private carregarNegociacoesConcluidas(): void {
    this.negociacaoService.listar().subscribe({
      next: (itens) => {
        this.negociacoesConcluidas = itens.filter((item) => item.status === 'CONCLUIDA');
        if (this.idNegociacaoSelecionada === null)
          this.idNegociacaoSelecionada = this.negociacoesConcluidas[0]?.id_negociacao ?? null;
      },
      error: (erro: Error) =>
        (this.mensagemFormulario =
          erro.message || 'Não foi possível carregar negociações concluídas.'),
    });
  }

  get negociacaoEscolhida(): NegociacaoDetalhada | undefined {
    return this.negociacoesConcluidas.find(
      (item) => item.id_negociacao === this.idNegociacaoSelecionada,
    );
  }

  get empresaSessaoId(): number | null {
    return this.session.usuario()?.idEmpresa ?? null;
  }

  nomeEmpresa(id: number | null): string {
    const n = this.negociacaoEscolhida;
    if (n?.id_empresa_anunciante === id) return n.empresa_anunciante;
    if (n?.id_empresa_solicitante === id) return n.empresa_solicitante;
    return '';
  }

  registrarDestinacao(): void {
    const negociacao = this.negociacaoEscolhida;
    const empresaId = this.session.usuario()?.idEmpresa;
    if (!negociacao || empresaId === null || empresaId === undefined || !this.dataNova) {
      this.mensagemFormulario = 'Selecione uma negociação concluída e uma data.';
      return;
    }
    const outraEmpresaId =
      empresaId === negociacao.id_empresa_anunciante
        ? negociacao.id_empresa_solicitante
        : negociacao.id_empresa_anunciante;
    if (
      empresaId !== negociacao.id_empresa_anunciante &&
      empresaId !== negociacao.id_empresa_solicitante
    ) {
      this.mensagemFormulario = 'Sua empresa não participa desta negociação.';
      return;
    }
    const dados = {
      id_empresa_remetente: this.minhaEmpresaRemetente ? empresaId : outraEmpresaId,
      id_empresa_destinataria: this.minhaEmpresaRemetente ? outraEmpresaId : empresaId,
      tipo_destinacao: this.tipoNova,
      data_destinacao: new Date(`${this.dataNova}T12:00:00`).toISOString(),
    };
    this.mensagemFormulario = '';
    this.destinacaoService.registrar(dados, [negociacao.id_negociacao]).subscribe({
      next: () => {
        this.mensagemFormulario = 'Destinação registrada.';
        this.carregarDestinacoes();
      },
      error: (erro: Error) =>
        (this.mensagemFormulario = erro.message || 'Não foi possível registrar a destinação.'),
    });
  }

  // Consulta as destinações cadastradas.
  carregarDestinacoes(): void {
    this.carregando = true;
    this.dadosCarregados = false;
    this.erro = '';

    this.destinacaoService.listar().subscribe({
      next: (dados) => {
        this.destinacoes = dados;
        this.carregando = false;
        this.dadosCarregados = true;
      },

      error: (erro: Error) => {
        this.erro = erro.message || 'Não foi possível carregar as destinações.';
        this.carregando = false;
      },
    });
  }

  // Total de destinações cadastradas.
  get totalDestinacoes(): number {
    return this.destinacoes.length;
  }

  // Total de destinações realizadas no mês atual.
  get destinacoesMes(): number {
    const hoje = new Date();

    return this.destinacoes.filter((d) => {
      const data = new Date(d.data_destinacao);

      return data.getMonth() === hoje.getMonth() && data.getFullYear() === hoje.getFullYear();
    }).length;
  }

  // Total de negociações vinculadas
  get totalNegociacoes(): number {
    const ids = this.destinacoes.flatMap((d) => d.ids_negociacoes);

    return new Set(ids).size;
  }

  // Obtém os tipos de destinação existentes.
  get tiposDestinacao(): string[] {
    const tipos = this.destinacoes.map((d) => d.tipo_destinacao);

    return [...new Set(tipos)].sort();
  }

  // Filtra as destinações por pesquisa e tipo.
  get destinacoesFiltradas(): DestinacaoDetalhada[] {
    const termo = this.pesquisa.trim().toLowerCase();

    return this.destinacoes.filter((d) => {
      const correspondePesquisa =
        d.empresa_remetente.toLowerCase().includes(termo) ||
        d.empresa_destinataria.toLowerCase().includes(termo) ||
        d.tipo_destinacao.toLowerCase().includes(termo) ||
        d.id_destinacao.toString().includes(termo);

      const correspondeTipo =
        this.tipoSelecionado === '' || d.tipo_destinacao === this.tipoSelecionado;

      return correspondePesquisa && correspondeTipo;
    });
  }

  // Expande ou recolhe os detalhes da destinação.
  alternarDetalhes(id: number): void {
    this.destinacaoExpandida = this.destinacaoExpandida === id ? null : id;
  }

  limparFiltros(): void {
    this.pesquisa = '';
    this.tipoSelecionado = '';
  }
}
