import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-anuncios',
  imports: [FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './anuncios.html',
  styleUrl: './anuncios.css',
})
export class Anuncios {
  private readonly formBuilder = inject(FormBuilder);

  readonly formulario = this.formBuilder.group({
    idLote: [null as number | null, Validators.required],
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    descricao: ['', Validators.required],
    quantidadeOfertada: [null as number | null, [Validators.required, Validators.min(0.01)]],
    modalidade: ['VENDA', Validators.required],
    preco: [null as number | null, [Validators.required, Validators.min(0)]],
    dataExpiracao: [''],
  });

  campoInvalido(campo: 'titulo' | 'descricao' | 'quantidadeOfertada' | 'preco'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.dirty || control.touched);
  }
}
