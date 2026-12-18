import { Armazenamento } from '../models/armazenamento.model';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Residuo, ClassificacaoResiduo, UnidadeResiduo } from '../models/residuo.model';
import { CLASSIFICACOES_RESIDUO, UNIDADES_RESIDUO } from '../models/residuo.model';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { ResiduoService } from '../services/residuo.service';

@Component({
  imports: [ReactiveFormsModule, DatePipe],
  selector: 'app-residuos',
  styleUrl: './residuos.css',
  templateUrl: './residuos.html',
})
export class Residuos {
  private readonly fb = inject(FormBuilder);
  private readonly residuoService = inject(ResiduoService);
  private readonly armazenamentoService = inject(ArmazenamentoService);
  private readonly residuoEditando = signal<Residuo | null>(null);
  private readonly rawResiduos = signal<Residuo[]>([]);
  private readonly locais = signal<Armazenamento[]>([]);

  protected readonly editandoId = computed(() => this.residuoEditando()?.idResiduo ?? null);
  protected readonly residuosVisiveis = computed(() => {
    const filtro = this.filtroAtivo();
    return this.rawResiduos().filter(
      (item) => filtro === 'todos' || (filtro === 'ativos' ? item.ativo : !item.ativo),
    );
  });
  protected readonly locaisAtivos = computed(() => this.locais().filter((item) => item.ativo));
  protected readonly classificacoes = CLASSIFICACOES_RESIDUO;
  protected readonly unidades = UNIDADES_RESIDUO;
  protected readonly nomesClassificacao: Record<ClassificacaoResiduo, string> = {
    PERIGOSO: 'Perigoso',
    NAO_PERIGOSO: 'Não perigoso',
    NAO_CLASSIFICADO: 'Não classificado',
  };
  protected readonly filtroAtivo = signal<'ativos' | 'inativos' | 'todos'>('ativos');
  protected readonly arquivoFoto = signal<File | null>(null);
  protected readonly fotoPreview = signal<string | null>(null);
  protected readonly erroFoto = signal('');
  protected readonly aviso = signal('');

  protected readonly form = this.fb.group({
    nome: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
    descricao: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(255)]),
    classificacao: this.fb.nonNullable.control<ClassificacaoResiduo>(
      'NAO_CLASSIFICADO',
      Validators.required,
    ),
    unidadeMedida: this.fb.nonNullable.control<UnidadeResiduo>('kg', Validators.required),
    idLocalArmazenamento: new FormControl<number | null>(null, Validators.required),
  });

  constructor() {
    this.carregar();
    this.armazenamentoService
      .listar()
      .subscribe({
        next: (dados) => this.locais.set(dados),
        error: () => this.aviso.set('Não foi possível carregar os locais.'),
      });
  }
  private carregar(): void {
    this.residuoService
      .listar(true)
      .subscribe({
        next: (dados) => this.rawResiduos.set(dados),
        error: () => this.aviso.set('Não foi possível carregar os resíduos.'),
      });
  }

  protected selecionarFoto(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.erroFoto.set('');
    this.arquivoFoto.set(file);
    this.fotoPreview.set(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.arquivoFoto.set(null);
      this.erroFoto.set('Selecione um arquivo de imagem.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.fotoPreview.set(String(reader.result));
    reader.onerror = () => this.erroFoto.set('Não foi possível ler a imagem selecionada.');
    reader.readAsDataURL(file);
  }

  protected salvar(): void {
    this.aviso.set('');
    this.form.markAllAsTouched();
    const editing = this.residuoEditando();
    const imageFile = this.arquivoFoto();
    if (this.form.invalid || (!editing && !imageFile) || this.erroFoto()) {
      if (!editing && !imageFile && !this.erroFoto())
        this.erroFoto.set('Anexe uma fotografia para cadastrar o resíduo.');
      return;
    }
    const { nome, descricao, classificacao, unidadeMedida, idLocalArmazenamento } =
      this.form.getRawValue();
    if (idLocalArmazenamento === null) return;
    const dados = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      classificacao,
      unidadeMedida,
      idLocalArmazenamento,
    };
    const requisicao = editing
      ? this.residuoService.atualizar(editing.idResiduo, dados, imageFile ?? undefined)
      : this.residuoService.adicionar(dados, imageFile!);
    requisicao.subscribe({
      next: () => {
        this.aviso.set(editing ? 'Resíduo atualizado.' : 'Resíduo cadastrado.');
        this.cancelarEdicao(false);
        this.carregar();
      },
      error: () => this.aviso.set('Não foi possível salvar o resíduo.'),
    });
  }

  protected editar(residuo: Residuo): void {
    this.residuoEditando.set(residuo);
    this.form.setValue({
      nome: residuo.nome,
      descricao: residuo.descricao,
      classificacao: residuo.classificacao,
      unidadeMedida: residuo.unidadeMedida,
      idLocalArmazenamento: residuo.idLocalArmazenamento,
    });
    const first = this.imagemDoResiduo(residuo.idResiduo);
    this.fotoPreview.set(first?.url ?? null);
    this.arquivoFoto.set(null);
    this.erroFoto.set('');
  }

  protected cancelarEdicao(limparAviso = true): void {
    this.residuoEditando.set(null);
    this.form.reset({
      nome: '',
      descricao: '',
      classificacao: 'NAO_CLASSIFICADO',
      unidadeMedida: 'kg',
      idLocalArmazenamento: null,
    });
    this.arquivoFoto.set(null);
    this.fotoPreview.set(null);
    this.erroFoto.set('');
    if (limparAviso) this.aviso.set('');
  }

  protected alternarAtivo(residuo: Residuo): void {
    this.residuoService.alterarAtivo(residuo.idResiduo, !residuo.ativo).subscribe({
      next: () => {
        this.aviso.set('Status atualizado.');
        this.carregar();
      },
      error: () => this.aviso.set('Não foi possível atualizar o resíduo.'),
    });
  }
  protected imagemDoResiduo(idResiduo: number) {
    return this.rawResiduos().find((r) => r.idResiduo === idResiduo)?.imagens?.[0];
  }
  protected nomeLocal(idLocal: number): string {
    return this.locais().find((l) => l.idLocal === idLocal)?.nome ?? '—';
  }
}
