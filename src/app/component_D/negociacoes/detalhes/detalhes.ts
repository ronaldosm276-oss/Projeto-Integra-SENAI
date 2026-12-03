
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { NegociacaoDetalhada } from '../../models/negociacao.model';
import { NegociacaoService } from '../../services/negociacao.service';

@Component({
    selector: 'app-detalhes',
    imports: [CommonModule, RouterLink],
    templateUrl: './detalhes.html',
    styleUrl: './detalhes.css'
})
export class Detalhes implements OnInit {

    negociacao: NegociacaoDetalhada | null = null;

    idNegociacao: number | null = null;

    carregando: boolean = false;
    erro: string = '';

    constructor(
        private route: ActivatedRoute,
        private negociacaoService: NegociacaoService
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

        if (!this.negociacaoService.modoDemonstrativoAtivo()) {
            this.erro = 'Não foi possível consultar a negociação no momento.';
            return;
        }

        this.carregando = true;
        this.erro = '';

        this.negociacaoService.buscarPorId(this.idNegociacao)
            .subscribe({

                next: (dados) => {
                    this.negociacao = dados;
                    this.carregando = false;
                },

                error: () => {
                    this.erro = 'Não foi possível carregar a negociação.';
                    this.carregando = false;
                }

            });
    }
}
