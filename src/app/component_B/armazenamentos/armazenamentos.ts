import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import type { Armazenamento } from '../models/armazenamento.model';
import { ArmazenamentoService } from '../services/armazenamento.service';
import { AvisoService } from '../services/aviso.service';
import { LoteService } from '../services/lote.service';
import { ResiduoService } from '../services/residuo.service';
import { nomeUnico, textoMinimo } from '../validadores';

/**
 * ABA ARMAZENAMENTOS
 * Cadastrar, editar e remover locais de armazenamento, com barra de ocupação.
 */
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-armazenamentos',
  styleUrl: './armazenamentos.css',
  templateUrl: './armazenamentos.html',
})
export class Armazenamentos {
  // ===== BLOCO 1: dependências =====
  private readonly fb = inject(FormBuilder);
  private readonly armazenamentoService = inject(ArmazenamentoService);
  private readonly residuoService = inject(ResiduoService);
  private readonly loteService = inject(LoteService);
  private readonly avisoService = inject(AvisoService);

  // ===== BLOCO 2: dados para o template =====
  protected readonly armazenamentos = this.armazenamentoService.armazenamentos;

  // ===== BLOCO 3: estado da tela =====
  protected readonly armazenamentoEditandoId = signal<number | null>(null);

  // ===== BLOCO 4: formulário de cadastro/edição =====
  protected readonly formArmazenamento = this.fb.nonNullable.group({
    nome: this.fb.nonNullable.control('', [
      Validators.required,
      textoMinimo(2),
      Validators.maxLength(60),
      nomeUnico((nome) =>
        this.armazenamentoService.nomeExiste(nome, this.armazenamentoEditandoId()),
      ),
    ]),
    localizacao: this.fb.nonNullable.control('', [
      Validators.required,
      textoMinimo(3),
      Validators.maxLength(100),
    ]),
    capacidadeKg: this.fb.nonNullable.control(0, [
      Validators.required,
      Validators.min(1),
      Validators.max(1000000),
    ]),
  });

  // ===== BLOCO 5: ações (cadastrar, editar, remover) =====
  protected salvarArmazenamento(): void {
    if (this.formArmazenamento.invalid) {
      this.formArmazenamento.markAllAsTouched();
      return;
    }
    const { nome, localizacao, capacidadeKg } = this.formArmazenamento.getRawValue();
    const dados = { nome: nome.trim(), localizacao: localizacao.trim(), capacidadeKg };
    const id = this.armazenamentoEditandoId();

    // regra: a nova capacidade não pode ser menor que o que já está ocupado
    if (id !== null) {
      const ocupado = this.loteService.ocupacaoKg(id);
      if (capacidadeKg < ocupado) {
        this.avisoService.mostrar(
          `A capacidade não pode ser menor que a ocupação atual (${ocupado} kg).`,
          '',
        );
        return;
      }
    }

    const erro =
      id === null
        ? this.armazenamentoService.adicionar(dados)
        : this.armazenamentoService.atualizar(id, dados);
    this.avisoService.mostrar(erro, id === null ? 'Local cadastrado.' : 'Local atualizado.');
    if (!erro) this.cancelarEdicao();
  }

  protected editarArmazenamento(a: Armazenamento): void {
    this.armazenamentoEditandoId.set(a.id); // antes do setValue, para a validação de nome único
    this.formArmazenamento.setValue({
      nome: a.nome,
      localizacao: a.localizacao,
      capacidadeKg: a.capacidadeKg,
    });
    this.avisoService.limpar();
  }

  protected cancelarEdicao(): void {
    this.armazenamentoEditandoId.set(null);
    this.formArmazenamento.reset({ nome: '', localizacao: '', capacidadeKg: 0 });
  }

  protected removerArmazenamento(a: Armazenamento): void {
    if (this.loteService.emUso(a.id) || this.residuoService.emUso(a.id)) {
      this.avisoService.mostrar(
        'Este local está vinculado a lotes ou resíduos e não pode ser removido.',
        '',
      );
      return;
    }
    if (!confirm(`Remover o local "${a.nome}"?`)) return;
    this.armazenamentoService.remover(a.id);
    if (this.armazenamentoEditandoId() === a.id) this.cancelarEdicao();
    this.avisoService.mostrar(null, 'Local removido.');
  }

  // ===== BLOCO 6: ocupação (barra e textos da tabela) =====
  protected ocupacao(id: number): number {
    return this.loteService.ocupacaoKg(id);
  }

  protected livre(a: Armazenamento): number {
    return this.loteService.livreKg(a);
  }

  protected percentual(a: Armazenamento): number {
    return Math.min(100, Math.round((this.ocupacao(a.id) / a.capacidadeKg) * 100));
  }
}
