import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ArmazenamentoService } from '../services/armazenamento.service';
import type { Armazenamento } from '../models/armazenamento.model';
import { DebugSessionService } from '../../shared/debug-session.service';

@Component({ selector: 'app-armazenamentos', imports: [ReactiveFormsModule], templateUrl: './armazenamentos.html', styleUrl: './armazenamentos.css' })
export class Armazenamentos {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ArmazenamentoService);
  private readonly session = inject(DebugSessionService);
  private readonly editing = signal<number | null>(null);
  protected readonly editandoId = this.editing;
  protected readonly locais = this.service.armazenamentos;
  protected readonly ativos = computed(() => this.locais().filter((item) => item.ativo));
  protected readonly aviso = signal('');
  protected readonly somenteLeitura = this.session.session()?.cargo === 'OPERADOR';
  protected readonly form = this.fb.nonNullable.group({ nome: ['', [Validators.required, Validators.maxLength(100)]], descricao: ['', [Validators.required, Validators.maxLength(255)]] });

  protected salvar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const dados = { nome: this.form.controls.nome.value.trim(), descricao: this.form.controls.descricao.value.trim() };
    const erro = this.editandoId() === null ? this.service.adicionar(dados) : this.service.atualizar(this.editandoId()!, dados);
    this.aviso.set(erro ?? 'Local salvo.');
    if (!erro) this.cancelar(false);
  }

  protected editar(item: Armazenamento): void { this.editing.set(item.idLocal); this.form.setValue({ nome: item.nome, descricao: item.descricao }); }
  protected alternarAtivo(item: Armazenamento): void { this.aviso.set(this.service.alterarAtivo(item.idLocal, !item.ativo) ?? 'Status atualizado.'); }
  protected cancelar(limparAviso = true): void { this.editing.set(null); this.form.reset({ nome: '', descricao: '' }); if (limparAviso) this.aviso.set(''); }
}
