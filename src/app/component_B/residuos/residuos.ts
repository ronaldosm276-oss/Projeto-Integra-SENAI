import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DemoDataService, type DemoImage } from '../../shared/demo-data.service';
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
  private readonly data = inject(DemoDataService);
  private readonly residuoService = inject(ResiduoService);
  private readonly armazenamentoService = inject(ArmazenamentoService);
  private readonly residuoEditando = signal<Residuo | null>(null);
  private readonly rawResiduos = this.residuoService.residuos;

  protected readonly editandoId = computed(() => this.residuoEditando()?.idResiduo ?? null);
  protected readonly residuosVisiveis = computed(() => {
    const filtro = this.filtroAtivo();
    return this.rawResiduos().filter((item) => filtro === 'todos' || (filtro === 'ativos' ? item.ativo : !item.ativo));
  });
  protected readonly locaisAtivos = computed(() => this.armazenamentoService.armazenamentos().filter((item) => item.ativo));
  protected readonly classificacoes = CLASSIFICACOES_RESIDUO;
  protected readonly unidades = UNIDADES_RESIDUO;
  protected readonly nomesClassificacao: Record<ClassificacaoResiduo, string> = {
    PERIGOSO: 'Perigoso', NAO_PERIGOSO: 'Não perigoso', NAO_CLASSIFICADO: 'Não classificado',
  };
  protected readonly filtroAtivo = signal<'ativos' | 'inativos' | 'todos'>('ativos');
  protected readonly arquivoFoto = signal<File | null>(null);
  protected readonly fotoPreview = signal<string | null>(null);
  protected readonly erroFoto = signal('');
  protected readonly aviso = signal('');

  protected readonly form = this.fb.group({
    nome: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
    descricao: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(255)]),
    classificacao: this.fb.nonNullable.control<ClassificacaoResiduo>('NAO_CLASSIFICADO', Validators.required),
    unidadeMedida: this.fb.nonNullable.control<UnidadeResiduo>('kg', Validators.required),
    idLocalArmazenamento: new FormControl<number | null>(null, Validators.required),
  });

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

  protected async salvar(): Promise<void> {
    this.aviso.set('');
    this.form.markAllAsTouched();
    const editing = this.residuoEditando();
    const imageFile = this.arquivoFoto();
    if (this.form.invalid || (!editing && !imageFile) || this.erroFoto()) {
      if (!editing && !imageFile && !this.erroFoto()) this.erroFoto.set('Anexe uma fotografia para cadastrar o resíduo.');
      return;
    }
    const { nome, descricao, classificacao, unidadeMedida, idLocalArmazenamento } = this.form.getRawValue();
    if (idLocalArmazenamento === null) return;
    const dados = { nome: nome.trim(), descricao: descricao.trim(), classificacao, unidadeMedida, idLocalArmazenamento };
    let imagem: DemoImage | undefined;
    if (imageFile) imagem = await this.criarRegistroImagem(imageFile, editing?.idResiduo ?? null);
    const erro = editing
      ? this.residuoService.atualizar(editing.idResiduo, dados, imagem)
      : imagem ? this.residuoService.adicionar(dados, imagem) : 'Fotografia obrigatória.';
    if (erro) { this.aviso.set(erro); return; }
    if (imagem && this.fotoPreview()) this.data.saveImagePreview(imagem.idImagem, this.fotoPreview()!);
    this.aviso.set(editing ? 'Resíduo atualizado neste navegador.' : 'Resíduo cadastrado neste navegador.');
    this.cancelarEdicao(false);
  }

  protected editar(residuo: Residuo): void {
    this.residuoEditando.set(residuo);
    this.form.setValue({ nome: residuo.nome, descricao: residuo.descricao, classificacao: residuo.classificacao,
      unidadeMedida: residuo.unidadeMedida, idLocalArmazenamento: residuo.idLocalArmazenamento });
    const first = this.imagemDoResiduo(residuo.idResiduo);
    this.fotoPreview.set(first ? this.preview(first.idImagem) : null);
    this.arquivoFoto.set(null);
    this.erroFoto.set('');
  }

  protected cancelarEdicao(limparAviso = true): void {
    this.residuoEditando.set(null);
    this.form.reset({ nome: '', descricao: '', classificacao: 'NAO_CLASSIFICADO', unidadeMedida: 'kg', idLocalArmazenamento: null });
    this.arquivoFoto.set(null);
    this.fotoPreview.set(null);
    this.erroFoto.set('');
    if (limparAviso) this.aviso.set('');
  }

  protected alternarAtivo(residuo: Residuo): void {
    const erro = this.residuoService.alterarAtivo(residuo.idResiduo, !residuo.ativo);
    this.aviso.set(erro ?? (residuo.ativo ? 'Resíduo desativado.' : 'Resíduo reativado.'));
  }

  protected imagemDoResiduo(idResiduo: number) { return this.residuoService.imagensDoResiduo(idResiduo)[0]; }
  protected preview(idImagem: number): string | null { return this.data.imagePreview(idImagem); }
  protected nomeLocal(idLocal: number): string { return this.armazenamentoService.nomeDe(idLocal); }

  private async criarRegistroImagem(file: File, idResiduo: number | null): Promise<DemoImage> {
    const idImagem = this.data.nextId('images');
    const dataUrl = this.fotoPreview() ?? '';
    const size = dataUrl ? Math.floor((dataUrl.split(',')[1]?.length ?? 0) * 3 / 4) : file.size;
    return { idImagem, idResiduo, idLote: null, caminhoRelativo: `/demo/images/${idImagem}`,
      nomeOriginal: file.name, tipoConteudo: file.type, tamanhoBytes: size, ordem: idResiduo === null ? 0 : this.residuoService.imagensDoResiduo(idResiduo).length,
      dataUpload: new Date().toISOString() };
  }
}
