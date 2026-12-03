import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemoDataService, type DemoUser } from '../../shared/demo-data.service';
import { DebugSessionService } from '../../shared/debug-session.service';

import { Usuario, UsuarioCadastro } from '../models/usuario.model';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrl: './usuarios.css',
  templateUrl: './usuarios.html',
})
export class Usuarios {
  // Controle da página
  pesquisa = '';
  filtroStatus = 'todos';
  mostrarFormulario = false;
  editandoId: number | null = null;

  mensagemSucesso = '';
  mensagemErro = '';

  mostrarSenha = false;
  mostrarConfirmarSenha = false;

  usuarios: Usuario[] = [];
  selectedEmpresaId: number | null = null;

  constructor(
    private readonly demoData: DemoDataService,
    private readonly session: DebugSessionService,
  ) {
    this.usuarios = this.listarUsuariosVisiveis();
  }

  formulario: UsuarioCadastro = this.formularioVazio();

  get empresas() { return this.demoData.collection('companies'); }
  get administrador(): boolean { return this.session.session()?.cargo === 'ADMINISTRADOR'; }

  // ==========================================
  // INDICADORES
  // ==========================================

  get totalUsuarios(): number {
    return this.usuarios.length;
  }

  get usuariosAtivos(): number {
    return this.usuarios.filter((u) => u.ativo).length;
  }

  get usuariosInativos(): number {
    return this.usuarios.filter((u) => !u.ativo).length;
  }

  // ==========================================
  // PESQUISA E FILTROS
  // ==========================================

  get usuariosFiltrados(): Usuario[] {
    const pesquisa = this.pesquisa.trim().toLowerCase();

    return this.usuarios.filter((usuario) => {
      const correspondePesquisa =
        usuario.nome.toLowerCase().includes(pesquisa) ||
        usuario.email.toLowerCase().includes(pesquisa) ||
        usuario.cargo.toLowerCase().includes(pesquisa);

      const correspondeStatus =
        this.filtroStatus === 'todos' ||
        (this.filtroStatus === 'ativos' && usuario.ativo) ||
        (this.filtroStatus === 'inativos' && !usuario.ativo);

      return correspondePesquisa && correspondeStatus;
    });
  }

  // ==========================================
  // FORMULÁRIO
  // ==========================================

  formularioVazio(): UsuarioCadastro {
    return {
      nome: '',
      cpf: '',
      email: '',
      telefone: '',
      cargo: '',
      senha: '',
      confirmarSenha: '',
    };
  }

  novoUsuario(): void {
    this.formulario = this.formularioVazio();
    this.selectedEmpresaId = this.session.session()?.companyId ?? null;
    this.editandoId = null;
    this.mensagemErro = '';
    this.mensagemSucesso = '';
    this.mostrarFormulario = true;
  }

  cancelar(): void {
    this.formulario = this.formularioVazio();
    this.editandoId = null;
    this.mostrarFormulario = false;
    this.mensagemErro = '';
    this.mostrarSenha = false;
    this.mostrarConfirmarSenha = false;
  }

  // ==========================================
  // MÁSCARAS AUTOMÁTICAS
  // ==========================================

  formatarCpf(valor: string): void {
    this.formulario.cpf = valor
      .replace(/\D/g, '')
      .slice(0, 11)
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }

  formatarTelefone(valor: string): void {
    let telefone = valor.replace(/\D/g, '').slice(0, 11);

    telefone = telefone.replace(/^(\d{2})(\d)/, '($1) $2');
    telefone = telefone.replace(/(\d)(\d{4})$/, '$1-$2');

    this.formulario.telefone = telefone;
  }

  // ==========================================
  // VALIDAÇÃO DO CPF
  // ==========================================

  validarCpf(): boolean {
    const cpf = this.formulario.cpf.replace(/\D/g, '');

    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
      return false;
    }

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

    return (
      calcularDigito(cpf.slice(0, 9)) === Number(cpf[9]) &&
      calcularDigito(cpf.slice(0, 10)) === Number(cpf[10])
    );
  }

  // ==========================================
  // REQUISITOS DA SENHA
  // ==========================================

  get senhaTamanhoValido(): boolean {
    return this.formulario.senha.length >= 8;
  }

  get senhaTemMaiuscula(): boolean {
    return /[A-Z]/.test(this.formulario.senha);
  }

  get senhaTemMinuscula(): boolean {
    return /[a-z]/.test(this.formulario.senha);
  }

  get senhaTemNumero(): boolean {
    return /[0-9]/.test(this.formulario.senha);
  }

  get senhaTemEspecial(): boolean {
    return /[^a-zA-Z0-9\s]/.test(this.formulario.senha);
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

  get senhasIguais(): boolean {
    return (
      this.formulario.confirmarSenha.length > 0 &&
      this.formulario.senha === this.formulario.confirmarSenha
    );
  }

  // ==========================================
  // CADASTRAR E ATUALIZAR USUÁRIO
  // ==========================================

  salvarUsuario(): void {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    if (
      !this.formulario.nome.trim() ||
      !this.formulario.cpf ||
      !this.formulario.email.trim() ||
      !this.formulario.telefone ||
      !this.formulario.cargo
    ) {
      this.mensagemErro = 'Preencha todos os campos obrigatórios.';
      return;
    }

    if (!this.validarCpf()) {
      this.mensagemErro = 'Informe um CPF válido.';
      return;
    }

    const cpf = this.formulario.cpf.replace(/\D/g, '');
    const telefone = this.formulario.telefone.replace(/\D/g, '');
    const email = this.formulario.email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.mensagemErro = 'Informe um e-mail válido.';
      return;
    }

    if (telefone.length !== 10 && telefone.length !== 11) {
      this.mensagemErro = 'Informe um telefone válido.';
      return;
    }

    const empresaId = this.administrador ? this.selectedEmpresaId : this.session.session()?.companyId ?? null;
    if (empresaId === null) {
      this.mensagemErro = 'Selecione a empresa deste usuário.';
      return;
    }

    const cpfDuplicado = this.usuarios.some(
      (u) => u.cpf.replace(/\D/g, '') === cpf && u.idUsuario !== this.editandoId,
    );

    if (cpfDuplicado) {
      this.mensagemErro = 'Este CPF já está cadastrado.';
      return;
    }

    const emailDuplicado = this.usuarios.some(
      (u) => u.email.toLowerCase() === email && u.idUsuario !== this.editandoId,
    );

    if (emailDuplicado) {
      this.mensagemErro = 'Este e-mail já está cadastrado.';
      return;
    }

    // Exigir senha no cadastro ou quando houver alteração
    if (this.editandoId === null || this.formulario.senha || this.formulario.confirmarSenha) {
      if (!this.senhaValida) {
        this.mensagemErro = 'A senha não atende aos requisitos.';
        return;
      }

      if (!this.senhasIguais) {
        this.mensagemErro = 'As senhas não coincidem.';
        return;
      }
    }

    if (this.editandoId !== null) {
      // Atualizar usuário existente
      this.usuarios = this.usuarios.map((usuario) => {
        if (usuario.idUsuario === this.editandoId) {
          return {
            ...usuario,
            nome: this.formulario.nome.trim(),
            cpf: cpf,
            email: email,
            telefone: telefone,
            cargo: this.formulario.cargo,
            idEmpresa: this.administrador ? this.selectedEmpresaId ?? usuario.idEmpresa : usuario.idEmpresa,
          };
        }

        return usuario;
      });

      this.mensagemSucesso = 'Usuário atualizado.';
    } else {
      // Criar novo usuário
      const novoId = Math.max(0, ...this.usuarios.map((u) => u.idUsuario ?? 0)) + 1;

      const novoUsuario: Usuario = {
        idUsuario: novoId,
        idEmpresa: empresaId!,
        nome: this.formulario.nome.trim(),
        cpf: cpf,
        email: email,
        telefone: telefone,
        cargo: this.formulario.cargo,
        dataCadastro: new Date().toISOString(),
        ativo: true,
      };

      this.usuarios.push(novoUsuario);

      this.mensagemSucesso = 'Usuário cadastrado.';
    }

    this.persistirUsuarios();

    this.cancelar();
  }

  // ==========================================
  // EDITAR USUÁRIO
  // ==========================================

  editarUsuario(usuario: Usuario): void {
    this.editandoId = usuario.idUsuario ?? null;
    this.selectedEmpresaId = usuario.idEmpresa ?? null;

    this.formulario = {
      nome: usuario.nome,
      cpf: usuario.cpf,
      email: usuario.email,
      telefone: usuario.telefone,
      cargo: usuario.cargo,
      senha: '',
      confirmarSenha: '',
    };

    this.formatarCpf(usuario.cpf);
    this.formatarTelefone(usuario.telefone);

    this.mensagemErro = '';
    this.mensagemSucesso = '';
    this.mostrarFormulario = true;
  }

  // ==========================================
  // ATIVAR E DESATIVAR USUÁRIO
  // ==========================================

  alterarStatus(usuario: Usuario): void {
    const acao = usuario.ativo ? 'desativar' : 'ativar';

    const confirmar = window.confirm(`Deseja realmente ${acao} o usuário ${usuario.nome}?`);

    if (!confirmar) {
      return;
    }

    usuario.ativo = !usuario.ativo;
    this.persistirUsuarios();

    this.mensagemSucesso = usuario.ativo
      ? 'Usuário ativado.'
      : 'Usuário desativado.';
  }

  private listarUsuariosVisiveis(): Usuario[] {
    const sessao = this.session.session();
    const registros = this.demoData.collection('users').filter((u) =>
      sessao?.cargo === 'ADMINISTRADOR' || (sessao?.companyId !== null && sessao?.companyId !== undefined && u.idEmpresa === sessao.companyId));
    return registros.map((u) => ({ ...u, idEmpresa: u.idEmpresa ?? 0 } as Usuario));
  }

  private persistirUsuarios(): void {
    const atuais = this.demoData.collection('users');
    const sessao = this.session.session();
    const ids = new Set(this.usuarios.map((u) => u.idUsuario));
    const preservados = atuais.filter((u) => !ids.has(u.idUsuario));
    const atualizados = this.usuarios.map((u) => ({
      ...atuais.find((anterior) => anterior.idUsuario === u.idUsuario),
      ...u,
      idEmpresa: u.idEmpresa ?? sessao?.companyId ?? 0,
      cargo: u.cargo.toUpperCase() as DemoUser['cargo'],
    } as DemoUser));
    this.demoData.save('users', [...preservados, ...atualizados]);
  }
}
