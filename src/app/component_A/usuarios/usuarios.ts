import { Empresa } from '../models/empresa.model';
import { EmpresaService } from '../services/empresa.service';
import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';

import { Usuario, UsuarioCadastro } from '../models/usuario.model';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [DatePipe, FormsModule],
  styleUrl: './usuarios.css',
  templateUrl: './usuarios.html',
})
export class Usuarios {
  private readonly usuarioService: UsuarioService;
  // Controle da página
  pesquisa = '';
  filtroStatus = 'todos';
  mostrarFormulario = false;
  editandoId: number | null = null;

  private readonly mensagemSucessoState = signal<string>('');
  get mensagemSucesso(): string {
    return this.mensagemSucessoState();
  }
  set mensagemSucesso(valor: string) {
    this.mensagemSucessoState.set(valor);
  }
  private readonly mensagemErroState = signal<string>('');
  get mensagemErro(): string {
    return this.mensagemErroState();
  }
  set mensagemErro(valor: string) {
    this.mensagemErroState.set(valor);
  }

  mostrarSenha = false;
  mostrarConfirmarSenha = false;

  private readonly usuariosState = signal<Usuario[]>([]);
  get usuarios(): Usuario[] {
    return this.usuariosState();
  }
  set usuarios(value: Usuario[]) {
    this.usuariosState.set(value);
  }
  selectedEmpresaId: number | null = null;

  constructor(
    private readonly session: AuthService,
    usuarioService: UsuarioService,
    private empresaService: EmpresaService,
  ) {
    this.usuarioService = usuarioService;
    this.carregarUsuarios();
    if (this.administrador)
      this.empresaService
        .listarEmpresas()
        .subscribe({
          next: (empresas) => (this.empresas = empresas),
          error: () => (this.mensagemErro = 'Não foi possível carregar empresas.'),
        });
  }

  formulario: UsuarioCadastro = this.formularioVazio();

  private readonly empresasState = signal<Empresa[]>([]);
  get empresas(): Empresa[] {
    return this.empresasState();
  }
  set empresas(valor: Empresa[]) {
    this.empresasState.set(valor);
  }
  get administrador(): boolean {
    return this.session.usuario()?.cargo === 'ADMINISTRADOR';
  }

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

  private carregarUsuarios(): void {
    this.usuarioService.listarUsuarios().subscribe({
      next: (usuarios) => (this.usuarios = usuarios),
      error: (erro: Error) =>
        (this.mensagemErro = erro.message || 'Não foi possível carregar os usuários.'),
    });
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
    this.selectedEmpresaId = this.session.usuario()?.idEmpresa ?? null;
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

    const empresaId = this.administrador
      ? this.selectedEmpresaId
      : (this.session.usuario()?.idEmpresa ?? null);
    if (empresaId === null) {
      this.mensagemErro = 'Selecione a empresa deste usuário.';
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

    const usuario: Usuario = {
      idUsuario: this.editandoId ?? undefined,
      idEmpresa: empresaId,
      nome: this.formulario.nome.trim(),
      cpf,
      email,
      telefone,
      ...(this.formulario.senha ? { senha: this.formulario.senha } : {}),
      cargo: this.formulario.cargo,
      ativo:
        this.editandoId === null
          ? true
          : (this.usuarios.find((item) => item.idUsuario === this.editandoId)?.ativo ?? true),
    };
    const operacao =
      this.editandoId !== null
        ? this.usuarioService.atualizarUsuario(usuario)
        : this.usuarioService.cadastrarUsuario(usuario);
    operacao.subscribe({
      next: () => {
        const mensagem = this.editandoId !== null ? 'Usuário atualizado.' : 'Usuário cadastrado.';
        this.carregarUsuarios();
        this.cancelar();
        this.mensagemSucesso = mensagem;
      },
      error: (erro: Error) =>
        (this.mensagemErro = erro.message || 'Não foi possível salvar o usuário.'),
    });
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

    this.usuarioService.alterarStatus(usuario.idUsuario!, !usuario.ativo).subscribe({
      next: (atualizado) => {
        this.carregarUsuarios();
        this.mensagemSucesso = atualizado.ativo ? 'Usuário ativado.' : 'Usuário desativado.';
      },
      error: (erro: Error) =>
        (this.mensagemErro = erro.message || 'Não foi possível alterar o status.'),
    });
  }
}
