import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Empresa } from '../models/empresa.model';
import { EmpresaService } from '../services/empresa.service';

@Component({
  selector: 'app-empresas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrl: './empresas.css',
  templateUrl: './empresas.html',
})
export class Empresas {

  private readonly empresaService = inject(EmpresaService);

  carregando = false;
  mensagemSucesso = '';
  mensagemErro = '';

  empresa: Empresa = this.formularioVazio();

  formularioVazio(): Empresa {
    return {
      razaoSocial: '',
      nomeFantasia: '',
      cnpj: '',
      email: '',
      telefone: '',
      cep: '',
      logradouro: '',
      numero: '',
      bairro: '',
      cidade: '',
      estado: ''
    };
  }

  cadastrarEmpresa(): void {

    this.carregando = true;
    this.mensagemSucesso = '';
    this.mensagemErro = '';

    const dados: Empresa = {
      ...this.empresa,
      cnpj: this.empresa.cnpj.replace(/\D/g, ''),
      cep: this.empresa.cep.replace(/\D/g, '')
    };

    this.empresaService.cadastrarEmpresa(dados).subscribe({

      next: () => {
        this.mensagemSucesso = 'Empresa cadastrada com sucesso!';
        this.empresa = this.formularioVazio();
        this.carregando = false;
      },

      error: (erro) => {
        console.error('Erro ao cadastrar empresa:', erro);

        this.mensagemErro = 'Não foi possível cadastrar a empresa.';
        this.carregando = false;
      }

    });
  }
}