import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Gestor } from '../models/gestor.model';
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
  // Verifica se a senha possui pelo menos 8 caracteres
  get senhaTamanhoValido(): boolean {
    return this.gestor.senha.length >= 8;
  }

  // Verifica se possui letra maiúscula
  get senhaTemMaiuscula(): boolean {
    return /[A-Z]/.test(this.gestor.senha);
  }

  // Verifica se possui letra minúscula
  get senhaTemMinuscula(): boolean {
    return /[a-z]/.test(this.gestor.senha);
  }

  // Verifica se possui número
  get senhaTemNumero(): boolean {
    return /[0-9]/.test(this.gestor.senha);
  }

  // Verifica se possui caractere especial
  get senhaTemEspecial(): boolean {
    return /[^a-zA-Z0-9\s]/.test(this.gestor.senha);
  }

  // Verifica todos os requisitos
  get senhaValida(): boolean {
    return (
      this.senhaTamanhoValido &&
      this.senhaTemMaiuscula &&
      this.senhaTemMinuscula &&
      this.senhaTemNumero &&
      this.senhaTemEspecial
    );
  }

  // Verifica se as senhas são iguais
  get senhasIguais(): boolean {
    return this.confirmarSenha.length > 0 && this.gestor.senha === this.confirmarSenha;
  }
  private readonly empresaService = inject(EmpresaService);
  private readonly http = inject(HttpClient);

  buscandoCep = false;
  erroCep = '';
  erroCnpj = '';
  carregando = false;
  mensagemSucesso = '';
  mensagemErro = '';

  empresa: Empresa = this.formularioVazio();
  // Controle das etapas do cadastro
  etapaAtual = 1;
  totalEtapas = 3;

  // Dados do gestor
  gestor: Gestor = {
    nome: '',
    cargo: '',
    email: '',
    telefone: '',
    senha: '',
  };

  confirmarSenha = '';
  erroSenha = '';
  mostrarSenha = false;
  mostrarConfirmarSenha = false;
  // Avançar para a próxima etapa
  proximaEtapa(): void {
    // Validação da empresa
    if (this.etapaAtual === 1) {
      if (!this.validarCnpj() || this.buscandoCep) {
        return;
      }
    }

    // Validação do gestor
    if (this.etapaAtual === 2) {
      this.erroSenha = '';

      if (!this.senhaValida) {
        this.erroSenha = 'A senha não atende aos requisitos de segurança.';
        return;
      }

      if (!this.senhasIguais) {
        this.erroSenha = 'As senhas não coincidem.';
        return;
      }
    }

    // Avançar para a próxima etapa
    if (this.etapaAtual < this.totalEtapas) {
      this.etapaAtual++;
    }
  }

  // Voltar para a etapa anterior
  voltarEtapa(): void {
    if (this.etapaAtual > 1) {
      this.etapaAtual--;
    }
  }

  // Inicializar e limpar o formulário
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
      estado: '',
    };
  }

  // Máscara automática de CNPJ (numérico)
  formatarCnpj(valor: string): void {
    this.empresa.cnpj = valor
      .replace(/\D/g, '')
      .slice(0, 14)
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }

  // Máscara automática de CEP
  formatarCep(valor: string): void {
    this.empresa.cep = valor
      .replace(/\D/g, '')
      .slice(0, 8)
      .replace(/^(\d{5})(\d)/, '$1-$2');
  }

  formatarTelefoneGestor(valor: string): void {
    let telefone = valor.replace(/\D/g, '').slice(0, 11);

    telefone = telefone.replace(/^(\d{2})(\d)/, '($1) $2');

    telefone = telefone.replace(/(\d)(\d{4})$/, '$1-$2');

    this.gestor.telefone = telefone;
  }

  // Máscara automática de telefone
  formatarTelefone(valor: string): void {
    let telefone = valor.replace(/\D/g, '').slice(0, 11);

    telefone = telefone.replace(/^(\d{2})(\d)/, '($1) $2');

    telefone = telefone.replace(/(\d)(\d{4})$/, '$1-$2');

    this.empresa.telefone = telefone;
  }

  // Validar CNPJ numérico
  validarCnpj(): boolean {
    const cnpj = this.empresa.cnpj.replace(/\D/g, '');

    this.erroCnpj = '';

    // Verificar quantidade de dígitos
    if (cnpj.length !== 14) {
      this.erroCnpj = 'O CNPJ deve possuir 14 dígitos.';
      return false;
    }

    // Impedir números repetidos
    if (/^(\d)\1+$/.test(cnpj)) {
      this.erroCnpj = 'CNPJ inválido.';
      return false;
    }

    const calcularDigito = (base: string): number => {
      let soma = 0;
      let peso = base.length - 7;

      for (let i = 0; i < base.length; i++) {
        soma += Number(base[i]) * peso;

        peso--;

        if (peso < 2) {
          peso = 9;
        }
      }

      const resto = soma % 11;

      return resto < 2 ? 0 : 11 - resto;
    };

    const primeiroDigito = calcularDigito(cnpj.slice(0, 12));
    const segundoDigito = calcularDigito(cnpj.slice(0, 13));

    if (primeiroDigito !== Number(cnpj[12]) || segundoDigito !== Number(cnpj[13])) {
      this.erroCnpj = 'CNPJ inválido.';
      return false;
    }

    return true;
  }

  // Buscar endereço automaticamente pelo CEP
  buscarCep(): void {
    console.log('Método buscarCep executado');

    const cep = this.empresa.cep.replace(/\D/g, '');

    this.erroCep = '';

    if (cep.length !== 8) {
      this.erroCep = 'Informe um CEP válido.';
      return;
    }

    this.buscandoCep = true;

    this.http
      .get<{
        logradouro: string;
        bairro: string;
        localidade: string;
        uf: string;
        erro?: boolean | string;
      }>(`https://viacep.com.br/ws/${cep}/json/`)
      .subscribe({
        next: (dados) => {
          if (dados.erro) {
            this.erroCep = 'CEP não encontrado.';
            this.buscandoCep = false;
            return;
          }

          this.empresa.logradouro = dados.logradouro;
          this.empresa.bairro = dados.bairro;
          this.empresa.cidade = dados.localidade;
          this.empresa.estado = dados.uf;

          this.buscandoCep = false;
        },

        error: () => {
          this.erroCep = 'Não foi possível consultar o CEP.';
          this.buscandoCep = false;
        },
      });
  }

  // Cadastrar empresa no banco de dados através da API
  cadastrarEmpresa(): void {
    if (!this.validarCnpj()) {
      return;
    }

    this.carregando = true;
    this.mensagemSucesso = '';
    this.mensagemErro = '';

    const dados: Empresa = {
      ...this.empresa,
      cnpj: this.empresa.cnpj.replace(/\D/g, ''),
      cep: this.empresa.cep.replace(/\D/g, ''),
    };

    this.empresaService.cadastrarEmpresa(dados).subscribe({
      next: () => {
        this.mensagemSucesso = 'Empresa cadastrada com sucesso!';
        this.empresa = this.formularioVazio();
        this.erroCep = '';
        this.carregando = false;
      },

      error: (erro) => {
        console.error('Erro ao cadastrar empresa:', erro);

        this.mensagemErro = 'Não foi possível cadastrar a empresa.';
        this.carregando = false;
      },
    });
  }
}
