import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { DemoDataService, type DemoBatch } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';
import { AnuncioService } from '../services/anuncio.service';
import type { Anuncio, NovoAnuncio } from '../models/anuncio.model';

@Component({ standalone: true, selector: 'app-anuncios', imports: [ReactiveFormsModule, RouterLink, DatePipe, DecimalPipe], templateUrl: './anuncios.html', styleUrl: './anuncios.css' })
export class Anuncios {
  private readonly fb = inject(FormBuilder);
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);
  private readonly anuncioService = inject(AnuncioService);
  protected readonly lotes = computed(() => {
    const companyId = this.session.session()?.companyId;
    return companyId === undefined || companyId === null ? [] : this.data.lotsForCompany(companyId).filter((lote) => this.data.quantidadeLivreParaAnunciar(lote.idLote) > 0);
  });
  protected readonly meusAnuncios = this.anuncioService.daEmpresa;
  protected aviso = '';
  protected descricaoLote(lote: DemoBatch): string {
    const waste = this.data.collection('wastes').find((item) => item.idResiduo === lote.idResiduo);
    return `Lote #${lote.idLote} · ${waste?.nome ?? 'Resíduo relacionado'} · ${lote.quantidadeInicial} ${waste?.unidadeMedida ?? ''}`;
  }
  protected quantidadeLivre(lote: DemoBatch): number { return this.data.quantidadeLivreParaAnunciar(lote.idLote); }
  protected disponivel(anuncio: Anuncio): number { return this.anuncioService.disponivel(anuncio.idAnuncio); }
  protected unidadeDeAnuncio(anuncio: Anuncio): string {
    const lote = this.data.collection('batches').find((item) => item.idLote === anuncio.idLote);
    return lote ? this.data.collection('wastes').find((item) => item.idResiduo === lote.idResiduo)?.unidadeMedida ?? '' : '';
  }

  protected publicar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const valor = this.form.getRawValue();
    if (valor.idLote === null || valor.quantidadeOfertada === null || valor.preco === null) return;
    const novo: NovoAnuncio = {
      idLote: valor.idLote,
      titulo: valor.titulo ?? '',
      descricao: valor.descricao ?? '',
      quantidadeOfertada: Number(valor.quantidadeOfertada),
      preco: Number(valor.preco),
      modalidade: valor.modalidade ?? 'VENDA',
      dataExpiracao: valor.dataExpiracao || null,
    };
    const erro = this.anuncioService.publicar(novo);
    this.aviso = erro ?? 'Anúncio publicado.';
    if (!erro) this.form.reset({ idLote: null, titulo: '', descricao: '', quantidadeOfertada: null, preco: 0, modalidade: 'VENDA', dataExpiracao: '' });
  }

  protected alterarStatus(anuncio: Anuncio, status: Anuncio['status']): void {
    this.aviso = this.anuncioService.alterarStatus(anuncio.idAnuncio, status) ?? 'Status do anúncio atualizado.';
  }
  protected readonly form = this.fb.group({
    idLote: [null as number | null, Validators.required],
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    descricao: ['', Validators.required],
    quantidadeOfertada: [null as number | null, [Validators.required, Validators.min(0.01)]],
    preco: [0, Validators.min(0)],
    modalidade: ['VENDA' as 'VENDA' | 'DOAÇÃO' | 'TROCA', Validators.required],
    dataExpiracao: [''],
  });
}
