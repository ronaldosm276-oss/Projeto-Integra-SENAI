import { LoteDetalhado } from '../../component_B/models/lote.model';
import { LoteService } from '../../component_B/services/lote.service';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { AnuncioService } from '../services/anuncio.service';
import type { Anuncio, AnuncioDetalhado, NovoAnuncio } from '../models/anuncio.model';

@Component({
  standalone: true,
  selector: 'app-anuncios',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, DecimalPipe],
  templateUrl: './anuncios.html',
  styleUrl: './anuncios.css',
})
export class Anuncios {
  private readonly fb = inject(FormBuilder);
  private readonly anuncioService = inject(AnuncioService);
  private readonly loteService = inject(LoteService);
  private readonly todosLotes = signal<LoteDetalhado[]>([]);
  protected readonly lotes = computed(() => this.todosLotes().filter((l) => l.quantidadeLivre > 0));
  protected readonly meusAnuncios = signal<AnuncioDetalhado[]>([]);
  private readonly avisoState = signal<string>('');
  protected get aviso(): string {
    return this.avisoState();
  }
  protected set aviso(valor: string) {
    this.avisoState.set(valor);
  }
  protected readonly arquivoFoto = signal<File | null>(null);
  protected readonly fotoPreview = signal<string | null>(null);
  protected readonly erroFoto = signal('');
  private campoFoto: HTMLInputElement | null = null;

  protected selecionarFoto(event: Event): void {
    this.campoFoto = event.target as HTMLInputElement;
    const file = this.campoFoto.files?.[0] ?? null;
    this.erroFoto.set('');
    this.arquivoFoto.set(null);
    this.fotoPreview.set(null);
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5_242_880) {
      this.erroFoto.set('Use uma imagem JPG, PNG ou WEBP de até 5 MB.');
      return;
    }
    this.arquivoFoto.set(file);
    const reader = new FileReader();
    reader.onload = () => this.fotoPreview.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  constructor() {
    this.carregar();
  }
  private carregar(): void {
    this.loteService
      .listar()
      .subscribe({
        next: (dados) => this.todosLotes.set(dados),
        error: () => (this.aviso = 'Não foi possível carregar os lotes.'),
      });
    this.anuncioService
      .listarDaEmpresa()
      .subscribe({
        next: (dados) => this.meusAnuncios.set(dados),
        error: () => (this.aviso = 'Não foi possível carregar seus anúncios.'),
      });
  }
  protected descricaoLote(lote: LoteDetalhado): string {
    return `Lote #${lote.idLote} · ${lote.residuo?.nome ?? 'Resíduo relacionado'} · ${lote.quantidadeInicial} ${lote.residuo?.unidadeMedida ?? ''}`;
  }
  protected quantidadeLivre(lote: LoteDetalhado): number {
    return lote.quantidadeLivre;
  }
  protected disponivel(anuncio: AnuncioDetalhado): number {
    return anuncio.quantidadeDisponivel;
  }
  protected unidadeDeAnuncio(anuncio: AnuncioDetalhado): string {
    return anuncio.residuo?.unidadeMedida ?? '';
  }

  protected publicar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const valor = this.form.getRawValue();
    if (valor.idLote === null || valor.quantidadeOfertada === null || valor.preco === null) return;
    const foto = this.arquivoFoto();
    if (!foto) {
      this.erroFoto.set('Anexe uma fotografia para publicar o anúncio.');
      return;
    }
    const novo: NovoAnuncio = {
      idLote: valor.idLote,
      titulo: valor.titulo ?? '',
      descricao: valor.descricao ?? '',
      quantidadeOfertada: Number(valor.quantidadeOfertada),
      preco: Number(valor.preco),
      modalidade: valor.modalidade ?? 'VENDA',
      dataExpiracao: valor.dataExpiracao || null,
    };
    this.anuncioService.publicar(novo).subscribe({
      next: (criado) => {
        this.aviso = 'Anúncio publicado.';
        this.anuncioService.enviarFoto(criado.idAnuncio, foto).subscribe({
          next: () => this.carregar(),
          error: () => (this.aviso = 'Anúncio publicado, mas a foto não foi enviada.'),
        });
        this.arquivoFoto.set(null);
        this.fotoPreview.set(null);
        if (this.campoFoto) this.campoFoto.value = '';
        this.form.reset({
          idLote: null,
          titulo: '',
          descricao: '',
          quantidadeOfertada: null,
          preco: 0,
          modalidade: 'VENDA',
          dataExpiracao: '',
        });
        this.carregar();
      },
      error: () => (this.aviso = 'Não foi possível publicar o anúncio.'),
    });
  }
  protected alterarStatus(anuncio: Anuncio, status: Anuncio['status']): void {
    this.anuncioService.alterarStatus(anuncio.idAnuncio, status).subscribe({
      next: () => {
        this.aviso = 'Status atualizado.';
        this.carregar();
      },
      error: () => (this.aviso = 'Não foi possível alterar o status.'),
    });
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