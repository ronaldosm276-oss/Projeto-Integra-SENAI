import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ArmazenamentoService } from '../services/armazenamento.service';
import type { Armazenamento } from '../models/armazenamento.model';
import { AuthService } from '../../component_A/services/auth.service';

@Component({
  selector: 'app-armazenamentos',
  imports: [ReactiveFormsModule],
  templateUrl: './armazenamentos.html',
  styleUrl: './armazenamentos.css',
})
export class Armazenamentos {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ArmazenamentoService);
  private readonly session = inject(AuthService);
  private readonly editing = signal<number | null>(null);
  protected readonly editandoId = this.editing;
  protected readonly locais = signal<Armazenamento[]>([]);
  protected readonly ativos = computed(() => this.locais().filter((item) => item.ativo));
  protected readonly aviso = signal('');
  protected readonly somenteLeitura = this.session.usuario()?.cargo === 'OPERADOR';
  protected readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    descricao: ['', [Validators.required, Validators.maxLength(255)]],
  });

  constructor() {
    this.carregar();
  }
  private carregar(): void {
    this.service
      .listar()
      .subscribe({
        next: (dados) => this.locais.set(dados),
        error: () => this.aviso.set('Não foi possível carregar os locais de armazenamento.'),
      });
  }

  protected salvar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const dados = {
      nome: this.form.controls.nome.value.trim(),
      descricao: this.form.controls.descricao.value.trim(),
    };
    const requisicao =
      this.editandoId() === null
        ? this.service.adicionar(dados)
        : this.service.atualizar(this.editandoId()!, dados);
    requisicao.subscribe({
      next: () => {
        this.aviso.set('Local salvo.');
        this.cancelar(false);
        this.carregar();
      },
      error: () => this.aviso.set('Não foi possível salvar o local.'),
    });
  }

  protected editar(item: Armazenamento): void {
    this.editing.set(item.idLocal);
    this.form.setValue({ nome: item.nome, descricao: item.descricao });
  }
  protected alternarAtivo(item: Armazenamento): void {
    this.service.alterarAtivo(item.idLocal, !item.ativo).subscribe({
      next: () => {
        this.aviso.set('Status atualizado.');
        this.carregar();
      },
      error: () => this.aviso.set('Não foi possível atualizar o status.'),
    });
  }
  protected cancelar(limparAviso = true): void {
    this.editing.set(null);
    this.form.reset({ nome: '', descricao: '' });
    if (limparAviso) this.aviso.set('');
  }
}
