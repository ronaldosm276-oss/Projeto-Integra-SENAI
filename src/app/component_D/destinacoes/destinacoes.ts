
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { DestinacaoDetalhada } from '../models/destinacao.model';
import { DestinacaoService } from '../services/destinacao.service';

@Component({
    selector: 'app-destinacoes',
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './destinacoes.html',
    styleUrl: './destinacoes.css'
})
export class Destinacoes implements OnInit {

    destinacoes: DestinacaoDetalhada[] = [];

    pesquisa: string = '';
    tipoSelecionado: string = '';

    carregando: boolean = false;
    dadosCarregados: boolean = false;
    erro: string = '';

    destinacaoExpandida: number | null = null;

    constructor(
        private destinacaoService: DestinacaoService
    ) {}

    ngOnInit(): void {
        this.carregarDestinacoes();
    }

    // Consulta as destinações cadastradas.
    carregarDestinacoes(): void {

        if (!this.destinacaoService.modoDemonstrativoAtivo()) {
            return;
        }

        this.carregando = true;
        this.dadosCarregados = false;
        this.erro = '';

        this.destinacaoService.listar().subscribe({

            next: (dados) => {
                this.destinacoes = dados;
                this.carregando = false;
                this.dadosCarregados = true;
            },

            error: () => {
                this.erro = 'Não foi possível carregar as destinações.';
                this.carregando = false;
            }

        });
    }

    get modoDemonstrativoAtivo(): boolean {
        return this.destinacaoService.modoDemonstrativoAtivo();
    }

    // Total de destinações cadastradas.
    get totalDestinacoes(): number {
        return this.destinacoes.length;
    }

    // Total de destinações realizadas no mês atual.
    get destinacoesMes(): number {

        const hoje = new Date();

        return this.destinacoes.filter(d => {

            const data = new Date(d.data_destinacao);

            return data.getMonth() === hoje.getMonth() &&
                   data.getFullYear() === hoje.getFullYear();

        }).length;
    }

    // Total de negociações vinculadas
    get totalNegociacoes(): number {

        const ids = this.destinacoes.flatMap(
            d => d.ids_negociacoes
        );

        return new Set(ids).size;
    }

    // Obtém os tipos de destinação existentes.
    get tiposDestinacao(): string[] {

        const tipos = this.destinacoes.map(
            d => d.tipo_destinacao
        );

        return [...new Set(tipos)].sort();
    }

    // Filtra as destinações por pesquisa e tipo.
    get destinacoesFiltradas(): DestinacaoDetalhada[] {

        const termo = this.pesquisa.trim().toLowerCase();

        return this.destinacoes.filter(d => {

            const correspondePesquisa =
                d.empresa_remetente.toLowerCase().includes(termo) ||
                d.empresa_destinataria.toLowerCase().includes(termo) ||
                d.tipo_destinacao.toLowerCase().includes(termo) ||
                d.id_destinacao.toString().includes(termo);

            const correspondeTipo =
                this.tipoSelecionado === '' ||
                d.tipo_destinacao === this.tipoSelecionado;

            return correspondePesquisa && correspondeTipo;

        });
    }

    // Expande ou recolhe os detalhes da destinação.
    alternarDetalhes(id: number): void {

        this.destinacaoExpandida =
            this.destinacaoExpandida === id ? null : id;
    }

    limparFiltros(): void {
        this.pesquisa = '';
        this.tipoSelecionado = '';
    }
}
