import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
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
  private readonly empresaService = inject(EmpresaService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  empresasRegistradas: Empresa[] = [];

  get modoAdministracao(): boolean { return this.router.url.split('?')[0] === '/cadastro-empresa'; }

  constructor() { this.carregarEmpresas(); }

  private carregarEmpresas(): void {
    this.empresaService.listarEmpresas().subscribe((empresas) => this.empresasRegistradas = empresas);
  }

  alternarAtivo(empresa: Empresa): void {
    if (!this.modoAdministracao || !empresa.idEmpresa) return;
    this.empresaService.atualizarEmpresa(empresa.idEmpresa, { ...empresa, ativo: !empresa.ativo }).subscribe(() => this.carregarEmpresas());
  }

  cadastrarEmpresaAdmin(): void {
    if (!this.modoAdministracao || !this.validarCnpj()) return;
    const required = [this.empresa.razaoSocial, this.empresa.nomeFantasia, this.empresa.email, this.empresa.telefone, this.empresa.cep, this.empresa.logradouro, this.empresa.numero, this.empresa.bairro, this.empresa.cidade, this.empresa.estado];
    if (required.some((value) => !value?.trim())) { this.mensagemErro = 'Preencha todos os campos obrigatórios da empresa.'; return; }
    const nova: Empresa = { ...this.empresa, cnpj: this.empresa.cnpj.replace(/\D/g, ''), cep: this.empresa.cep.replace(/\D/g, ''), dataCadastro: new Date().toISOString(), ativo: true };
    this.empresaService.cadastrarEmpresa(nova).subscribe(() => {
      this.carregarEmpresas();
      this.mensagemSucesso = 'Empresa cadastrada neste navegador. Nenhuma solicitação de aprovação foi criada.';
      this.empresa = this.formularioVazio();
      this.mensagemErro = '';
    });
  }

  // Controle de mensagens e carregamento
  buscandoCep = false;
  erroCep = '';
  erroCnpj = '';
  erroCpf = '';
  erroSenha = '';
  carregando = false;
  mensagemSucesso = '';
  mensagemErro = '';

  // Controle das etapas do cadastro
  etapaAtual = 1;
  totalEtapas = 3;

  // Dados da empresa
  empresa: Empresa = this.formularioVazio();

  // Dados do gestor
  gestor: Gestor = {
    nome: '',
    cpf: '',
    cargo: '',
    email: '',
    telefone: '',
    senha: '',
  };

  // Controle das senhas
  confirmarSenha = '';
  mostrarSenha = false;
  mostrarConfirmarSenha = false;

  // ==========================================
  // REQUISITOS DE SEGURANÇA DA SENHA
  // ==========================================

  get senhaTamanhoValido(): boolean {
    return this.gestor.senha.length >= 8;
  }

  get senhaTemMaiuscula(): boolean {
    return /[A-Z]/.test(this.gestor.senha);
  }

  get senhaTemMinuscula(): boolean {
    return /[a-z]/.test(this.gestor.senha);
  }

  get senhaTemNumero(): boolean {
    return /[0-9]/.test(this.gestor.senha);
  }

  get senhaTemEspecial(): boolean {
    return /[^a-zA-Z0-9\s]/.test(this.gestor.senha);
  }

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

  // ==========================================
  // CONTROLE DAS ETAPAS
  // ==========================================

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
      this.erroCpf = '';

      // Validar CPF
      if (!this.validarCpfGestor()) {
        return;
      }

      // Validar requisitos da senha
      if (!this.senhaValida) {
        this.erroSenha = 'A senha não atende aos requisitos de segurança.';
        return;
      }

      // Confirmar senha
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

  // ==========================================
  // INICIALIZAÇÃO DO FORMULÁRIO
  // ==========================================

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
      dataCadastro: '',
      ativo: true,
    };
  }

  // ==========================================
  // MÁSCARAS AUTOMÁTICAS
  // ==========================================

  // Máscara automática de CPF do gestor
  formatarCpfGestor(valor: string): void {
    this.erroCpf = '';

    this.gestor.cpf = valor
      .replace(/\D/g, '')
      .slice(0, 11)
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }

  // Máscara automática de CNPJ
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

  // Máscara automática de telefone do gestor
  formatarTelefoneGestor(valor: string): void {
    let telefone = valor.replace(/\D/g, '').slice(0, 11);

    telefone = telefone.replace(/^(\d{2})(\d)/, '($1) $2');
    telefone = telefone.replace(/(\d)(\d{4})$/, '$1-$2');

    this.gestor.telefone = telefone;
  }

  // Máscara automática de telefone da empresa
  formatarTelefone(valor: string): void {
    let telefone = valor.replace(/\D/g, '').slice(0, 11);

    telefone = telefone.replace(/^(\d{2})(\d)/, '($1) $2');
    telefone = telefone.replace(/(\d)(\d{4})$/, '$1-$2');

    this.empresa.telefone = telefone;
  }

  // ==========================================
  // VALIDAÇÃO DO CPF
  // ==========================================

  validarCpfGestor(): boolean {
    const cpf = this.gestor.cpf.replace(/\D/g, '');

    this.erroCpf = '';

    // Verificar quantidade de dígitos
    if (cpf.length !== 11) {
      this.erroCpf = 'O CPF deve possuir 11 dígitos.';
      return false;
    }

    // Impedir números repetidos
    if (/^(\d)\1+$/.test(cpf)) {
      this.erroCpf = 'CPF inválido.';
      return false;
    }

    // Calcular dígitos verificadores
    const calcularDigito = (base: string): number => {
      let soma = 0;
      let peso = base.length + 1;

      for (let i = 0; i < base.length; i++) {
        soma += Number(base[i]) * peso;
        peso--;
      }

      const resto = (soma * 10) % 11;

      return resto === 10 ? 0 : resto;
    };

    const primeiroDigito = calcularDigito(cpf.slice(0, 9));
    const segundoDigito = calcularDigito(cpf.slice(0, 10));

    if (primeiroDigito !== Number(cpf[9]) || segundoDigito !== Number(cpf[10])) {
      this.erroCpf = 'CPF inválido.';
      return false;
    }

    return true;
  }

  // ==========================================
  // VALIDAÇÃO DO CNPJ
  // ==========================================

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

    // Calcular dígitos verificadores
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

  // ==========================================
  // CONSULTA AUTOMÁTICA DE CEP
  // ==========================================

  buscarCep(): void {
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

  // ==========================================
  // CADASTRO DA EMPRESA
  // ==========================================

  cadastrarEmpresa(): void {
    this.mensagemSucesso = '';
    this.mensagemErro = 'O envio da solicitação aguarda os campos e endpoints de aprovação na API. Nenhum dado foi enviado ou salvo.';
  }
}
