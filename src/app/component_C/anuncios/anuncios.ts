import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DemoDataService, type DemoBatch } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';

@Component({ standalone: true, selector: 'app-anuncios', imports: [ReactiveFormsModule, RouterLink], templateUrl: './anuncios.html', styleUrl: './anuncios.css' })
export class Anuncios {
  private readonly fb = inject(FormBuilder);
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);
  protected readonly lotes = computed(() => {
    const companyId = this.session.session()?.companyId;
    return companyId === undefined || companyId === null ? [] : this.data.lotsForCompany(companyId);
  });
  protected readonly aviso = 'A publicação aguarda o endpoint da API. O formulário não grava anúncios demonstrativos.';
  protected descricaoLote(lote: DemoBatch): string {
    const waste = this.data.collection('wastes').find((item) => item.idResiduo === lote.idResiduo);
    return `Lote #${lote.idLote} · ${waste?.nome ?? 'Resíduo relacionado'} · ${lote.quantidadeInicial} ${waste?.unidadeMedida ?? ''}`;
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
