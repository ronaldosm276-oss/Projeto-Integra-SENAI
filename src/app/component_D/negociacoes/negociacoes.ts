
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { NegociacaoDetalhada } from '../models/negociacao.model';
import { NegociacaoService } from '../services/negociacao.service';
import { DebugSessionService } from '../../shared/debug-session.service';

@Component({
    selector: 'app-negociacoes',
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './negociacoes.html',
    styleUrl: './negociacoes.css'
})
export class Negociacoes implements OnInit {

    negociacoes: NegociacaoDetalhada[] = [];

    // Obter o ID da empresa pelo serviço de autenticação.
    empresaAtual: number | null = null;

    abaAtual: string = 'todas';
    pesquisa: string = '';

    carregando: boolean = false;
    dadosCarregados: boolean = false;
    erro: string = '';

    atualizando: boolean = false;

    // Confirmar os valores de status com os ENUMs
    // do banco de dados e o contrato da API.

    constructor(
        private negociacaoService: NegociacaoService,
        private session: DebugSessionService
    ) { this.empresaAtual = this.session.session()?.companyId ?? null; }

    ngOnInit(): void {
        this.carregarNegociacoes();
    }

    // Carrega as negociações retornadas pela API.
    carregarNegociacoes(): void {

        if (!this.negociacaoService.modoDemonstrativoAtivo()) {
            return;
        }

        this.carregando = true;
        this.dadosCarregados = false;
        this.erro = '';

        this.negociacaoService.listar().subscribe({
            next: (dados) => {
                this.negociacoes = dados;
                this.carregando = false;
                this.dadosCarregados = true;
            },

            error: () => {
                this.erro = 'Não foi possível carregar as negociações.';
                this.carregando = false;
            }
        });
    }

    get modoDemonstrativoAtivo(): boolean {
        return this.negociacaoService.modoDemonstrativoAtivo();
    }

    // Altera a aba de visualização.
    alterarAba(aba: string): void {
        this.abaAtual = aba;
    }

    // Verifica se a empresa atual recebeu a negociação.
    recebida(negociacao: NegociacaoDetalhada): boolean {

        return this.empresaAtual !== null &&
            negociacao.id_empresa_anunciante === this.empresaAtual;
    }

    // Verifica se a empresa atual enviou a negociação.
    enviada(negociacao: NegociacaoDetalhada): boolean {

        return this.empresaAtual !== null &&
            negociacao.id_empresa_solicitante === this.empresaAtual;
    }

    // Retorna o nome da outra empresa participante.
    obterEmpresa(negociacao: NegociacaoDetalhada): string {

        if (this.enviada(negociacao)) {
            return negociacao.empresa_anunciante;
        }

        if (this.recebida(negociacao)) {
            return negociacao.empresa_solicitante;
        }

        return '';
    }

    // Indicadores de negociações por status.
    get pendentes(): number {
        return this.negociacoes.filter(
            n => n.status === 'PENDENTE'
        ).length;
    }

    get aceitas(): number {
        return this.negociacoes.filter(
            n => n.status === 'ACEITA'
        ).length;
    }

    get concluidas(): number {
        return this.negociacoes.filter(
            n => ['CONCLUIDA', 'CONCLUIDA'].includes(n.status)
        ).length;
    }

    // Aplica os filtros selecionados pelo usuário.
    get negociacoesFiltradas(): NegociacaoDetalhada[] {

        let lista = this.negociacoes;

        if (this.abaAtual === 'recebidas') {
            lista = lista.filter(n => this.recebida(n));
        }

        if (this.abaAtual === 'enviadas') {
            lista = lista.filter(n => this.enviada(n));
        }

        if (this.abaAtual === 'historico') {
            lista = lista.filter(n =>
                ['CONCLUIDA', 'CONCLUIDA', 'RECUSADA', 'CANCELADA']
                    .includes(n.status)
            );
        }

        const termo = this.pesquisa.trim().toLowerCase();

        return lista.filter(n =>
            n.titulo_anuncio.toLowerCase().includes(termo) ||
            n.empresa_solicitante.toLowerCase().includes(termo) ||
            n.empresa_anunciante.toLowerCase().includes(termo)
        );
    }

    // Aceita uma solicitação recebida.
    aceitar(negociacao: NegociacaoDetalhada): void {

        if (!this.recebida(negociacao) ||
            negociacao.status !== 'PENDENTE') {
            return;
        }

        this.atualizarStatus(
            negociacao.id_negociacao,
            'ACEITA'
        );
    }

    // Recusa uma solicitação recebida.
    recusar(negociacao: NegociacaoDetalhada): void {

        if (!this.recebida(negociacao) ||
            negociacao.status !== 'PENDENTE') {
            return;
        }

        this.atualizarStatus(
            negociacao.id_negociacao,
            'RECUSADA'
        );
    }

    // Cancela uma solicitação enviada.
    cancelar(negociacao: NegociacaoDetalhada): void {

        if (!this.enviada(negociacao) ||
            negociacao.status !== 'PENDENTE') {
            return;
        }

        this.atualizarStatus(
            negociacao.id_negociacao,
            'CANCELADA'
        );
    }

    // Envia a alteração de status ao backend.
    private atualizarStatus(id: number, status: 'PENDENTE' | 'ACEITA' | 'RECUSADA' | 'CONCLUIDA' | 'CANCELADA'): void {

        if (!this.modoDemonstrativoAtivo || this.atualizando) {
            return;
        }

        this.erro = '';
        this.atualizando = true;

        this.negociacaoService.atualizarStatus(id, status)
            .subscribe({

                next: () => {
                    this.atualizando = false;

                    // Atualiza a lista após confirmação da API.
                    this.carregarNegociacoes();
                },

                error: () => {
                    this.erro = 'Não foi possível alterar a negociação.';
                    this.atualizando = false;
                }
            });
    }
}
