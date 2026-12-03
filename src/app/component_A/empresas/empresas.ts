import { Component, inject, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { Empresa } from '../models/empresa.model';
import { EmpresaService } from '../services/empresa.service';
import { DemoDataService } from '../../shared/demo-data.service';

@Component({
  selector: 'app-empresas',
  standalone: true,
  imports: [FormsModule, RouterLink],
  styleUrl: './empresas.css',
  templateUrl: './empresas.html',
})
export class Empresas {
  private readonly empresaService = inject(EmpresaService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly demoData = inject(DemoDataService);

  private readonly etapaAtualState = signal(1);
  private readonly buscandoCepState = signal(false);
  private readonly carregandoState = signal(false);
  private readonly mensagemSucessoState = signal('');
  private readonly mensagemErroState = signal('');

  get etapaAtual(): number { return this.etapaAtualState(); }
  set etapaAtual(value: number) { this.etapaAtualState.set(value); }
  get buscandoCep(): boolean { return this.buscandoCepState(); }
  set buscandoCep(value: boolean) { this.buscandoCepState.set(value); }
  get carregando(): boolean { return this.carregandoState(); }
  set carregando(value: boolean) { this.carregandoState.set(value); }
  get mensagemSucesso(): string { return this.mensagemSucessoState(); }
  set mensagemSucesso(value: string) { this.mensagemSucessoState.set(value); }
  get mensagemErro(): string { return this.mensagemErroState(); }
  set mensagemErro(value: string) { this.mensagemErroState.set(value); }

  get modoAdministracao(): boolean {
    return this.router.url.split('?')[0] === '/admin/empresas/nova';
  }

  constructor() {}

  // Controle de mensagens e carregamento
  erroCep = '';
  erroCnpj = '';
  erroCpf = '';
  erroSenha = '';

  // Controle das etapas do cadastro
  totalEtapas = 3;

  // Dados da empresa
  empresa: Empresa = this.formularioVazio();

  // Dados do gestor
  gestor = {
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
      const cnpj = this.empresa.cnpj.replace(/\D/g, '');
      const empresaDuplicada = this.demoData
        .collection('companies')
        .some((item) => item.cnpj.replace(/\D/g, '') === cnpj);
      const emailEmpresa = this.empresa.email.trim().toLowerCase();
      const emailEmpresaDuplicado = this.demoData
        .collection('companies')
        .some((item) => item.email.trim().toLowerCase() === emailEmpresa);
      const solicitacaoDuplicada = this.demoData
        .collection('companyRequests')
        .some(
          (item) =>
            item.status === 'PENDENTE' &&
            (item.empresa.cnpj.replace(/\D/g, '') === cnpj ||
              item.empresa.email.trim().toLowerCase() === emailEmpresa),
        );
      if (empresaDuplicada || emailEmpresaDuplicado || solicitacaoDuplicada) {
        this.erroCnpj = 'CNPJ ou e-mail empresarial já cadastrado ou com solicitação pendente.';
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
      const cpf = this.gestor.cpf.replace(/\D/g, '');
      if (this.demoData.collection('users').some((user) => user.cpf.replace(/\D/g, '') === cpf)) {
        this.erroCpf = 'Este CPF já está cadastrado.';
        return;
      }
      if (
        this.demoData
          .collection('users')
          .some((user) => user.email.toLowerCase() === this.gestor.email.trim().toLowerCase())
      ) {
        this.mensagemErro = 'Este e-mail já está cadastrado.';
        return;
      }
      const solicitacoes = this.demoData
        .collection('companyRequests')
        .filter((item) => item.status === 'PENDENTE');
      if (solicitacoes.some((item) => item.gestor.cpf.replace(/\D/g, '') === cpf)) {
        this.erroCpf = 'Este CPF já está em uma solicitação pendente.';
        return;
      }
      if (
        solicitacoes.some(
          (item) => item.gestor.email.toLowerCase() === this.gestor.email.trim().toLowerCase(),
        )
      ) {
        this.mensagemErro = 'Este e-mail já está em uma solicitação pendente.';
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
    this.mensagemErro = '';
    const nova: Empresa = {
      ...this.empresa,
      cnpj: this.empresa.cnpj.replace(/\D/g, ''),
      cep: this.empresa.cep.replace(/\D/g, ''),
      dataCadastro: new Date().toISOString(),
      ativo: true,
    };
    if (!this.modoAdministracao) {
      const solicitacoes = this.demoData.collection('companyRequests');
      this.demoData.save('companyRequests', [
        ...solicitacoes,
        {
          idSolicitacao: this.demoData.nextId('companyRequests'),
          empresa: { ...nova, nomeFantasia: nova.nomeFantasia || '' },
          gestor: {
            nome: this.gestor.nome.trim(),
            cpf: this.gestor.cpf.replace(/\D/g, ''),
            email: this.gestor.email.trim(),
            telefone: this.gestor.telefone,
          },
          dataSolicitacao: new Date().toISOString(),
          status: 'PENDENTE' as const,
        },
      ]);
      this.mensagemSucesso = 'Solicitação enviada. Aguarde a análise do administrador.';
      return;
    }
    this.empresaService.cadastrarEmpresa(nova).subscribe((criada) => {
      const usuarios = this.demoData.collection('users');
      this.demoData.save('users', [
        ...usuarios,
        {
          idUsuario: this.demoData.nextId('users'),
          idEmpresa: criada.idEmpresa!,
          nome: this.gestor.nome.trim(),
          cpf: this.gestor.cpf.replace(/\D/g, ''),
          email: this.gestor.email.trim(),
          telefone: this.gestor.telefone,
          cargo: 'GESTOR',
          ativo: true,
          dataCadastro: new Date().toISOString(),
        },
      ]);
      this.mensagemSucesso = 'Empresa e gestor cadastrados.';
      void this.router.navigateByUrl('/admin/empresas');
    });
  }
}
