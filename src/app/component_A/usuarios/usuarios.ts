import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, Observable } from 'rxjs';

import { Usuario, UsuarioCadastro, UsuarioAtualizacao } from '../models/usuario.model';

import { UsuarioService } from '../services/usuario.service';

// Campos utilizados exclusivamente no formulário
interface UsuarioFormulario extends UsuarioCadastro {
  confirmarSenha: string;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrl: './usuarios.css',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly cdr = inject(ChangeDetectorRef);

  // ==========================================
  // CONTROLE DA PÁGINA
  // ==========================================

  pesquisa = '';
  filtroStatus = 'todos';
  filtroPermissao = 'todos';

  mostrarFormulario = false;
  editandoId: number | null = null;

  carregando = false;
  salvando = false;
  processandoId: number | null = null;

  mensagemSucesso = '';
  mensagemErro = '';

  mostrarSenha = false;
  mostrarConfirmarSenha = false;

  // Dados reais retornados pelo backend
  usuarios: Usuario[] = [];

  formulario: UsuarioFormulario = this.formularioVazio();

  // ==========================================
  // INICIALIZAÇÃO
  // ==========================================

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  // ==========================================
  // CARREGAR FUNCIONÁRIOS DO BACKEND
  // ==========================================

  carregarUsuarios(): void {
    if (this.carregando) {
      return;
    }

    this.carregando = true;
    this.mensagemErro = '';

    this.usuarioService
      .listarUsuarios()
      .pipe(
        finalize(() => {
          this.carregando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (usuarios) => {
          this.usuarios = usuarios;
        },

        error: (erro) => {
          this.tratarErro(erro);
        },
      });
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

  get usuariosPodemAnunciar(): number {
    return this.usuarios.filter((u) => u.ativo && u.podeAnunciar).length;
  }

  // ==========================================
  // PESQUISA E FILTROS
  // ==========================================

  get usuariosFiltrados(): Usuario[] {
    const pesquisa = this.pesquisa.trim().toLowerCase();
    const pesquisaNumerica = pesquisa.replace(/\D/g, '');

    return this.usuarios.filter((usuario) => {
      const correspondePesquisa =
        usuario.nome.toLowerCase().includes(pesquisa) ||
        usuario.email.toLowerCase().includes(pesquisa) ||
        usuario.cargo.toLowerCase().includes(pesquisa) ||
        (pesquisaNumerica.length > 0 &&
          /^[\d.\-\s()]+$/.test(pesquisa) &&
          usuario.cpf.includes(pesquisaNumerica));

      const correspondeStatus =
        this.filtroStatus === 'todos' ||
        (this.filtroStatus === 'ativos' && usuario.ativo) ||
        (this.filtroStatus === 'inativos' && !usuario.ativo);

      const correspondePermissao =
        this.filtroPermissao === 'todos' ||
        (this.filtroPermissao === 'permitidos' && usuario.podeAnunciar) ||
        (this.filtroPermissao === 'bloqueados' && !usuario.podeAnunciar);

      return correspondePesquisa && correspondeStatus && correspondePermissao;
    });
  }

  limparFiltros(): void {
    this.pesquisa = '';
    this.filtroStatus = 'todos';
    this.filtroPermissao = 'todos';
  }

  // ==========================================
  // FORMULÁRIO
  // ==========================================

  formularioVazio(): UsuarioFormulario {
    return {
      nome: '',
      cpf: '',
      email: '',
      telefone: '',
      senha: '',
      confirmarSenha: '',
      podeAnunciar: false,
    };
  }

  novoUsuario(): void {
    if (this.salvando || this.processandoId !== null) {
      return;
    }

    this.formulario = this.formularioVazio();

    this.editandoId = null;
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    this.mostrarSenha = false;
    this.mostrarConfirmarSenha = false;

    this.mostrarFormulario = true;
  }

  cancelar(): void {
    if (this.salvando) {
      return;
    }

    this.fecharFormulario();
    this.mensagemErro = '';
  }

  private fecharFormulario(): void {
    this.formulario = this.formularioVazio();

    this.editandoId = null;
    this.mostrarFormulario = false;

    this.mostrarSenha = false;
    this.mostrarConfirmarSenha = false;
  }

  // ==========================================
  // MÁSCARAS AUTOMÁTICAS
  // ==========================================

  formatarCpf(valor: string): void {
    this.formulario.cpf = this.exibirCpf(valor);
  }

  exibirCpf(valor: string): string {
    return valor
      .replace(/\D/g, '')
      .slice(0, 11)
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }

  formatarTelefone(valor: string): void {
    this.formulario.telefone = this.exibirTelefone(valor);
  }

  exibirTelefone(valor: string): string {
    let telefone = valor.replace(/\D/g, '').slice(0, 11);

    telefone = telefone.replace(/^(\d{2})(\d)/, '($1) $2');

    telefone = telefone.replace(/(\d)(\d{4})$/, '$1-$2');

    return telefone;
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
    return this.formulario.senha.length >= 8 && this.formulario.senha.length <= 128;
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
  // CADASTRAR E ATUALIZAR FUNCIONÁRIO
  // ==========================================

  salvarUsuario(): void {
    if (this.salvando || this.carregando || this.processandoId !== null) {
      return;
    }

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    const nome = this.formulario.nome.trim();
    const cpf = this.formulario.cpf.replace(/\D/g, '');
    const telefone = this.formulario.telefone.replace(/\D/g, '');
    const email = this.formulario.email.trim().toLowerCase();

    // Validar campos obrigatórios

    if (!nome || !cpf || !email || !telefone) {
      this.mensagemErro = 'Preencha todos os campos obrigatórios.';
      return;
    }

    if (nome.length > 150 || email.length > 150) {
      this.mensagemErro = 'O nome e o e-mail devem possuir até 150 caracteres.';
      return;
    }

    // Validar CPF

    if (!this.validarCpf()) {
      this.mensagemErro = 'Informe um CPF válido.';
      return;
    }

    // Validar e-mail

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.mensagemErro = 'Informe um e-mail válido.';
      return;
    }

    // Validar telefone

    if (telefone.length !== 10 && telefone.length !== 11) {
      this.mensagemErro = 'Informe um telefone válido.';
      return;
    }

    // Verificar CPF duplicado na listagem

    const cpfDuplicado = this.usuarios.some(
      (u) => u.cpf.replace(/\D/g, '') === cpf && u.idUsuario !== this.editandoId,
    );

    if (cpfDuplicado) {
      this.mensagemErro = 'Este CPF já está cadastrado.';
      return;
    }

    // Verificar e-mail duplicado na listagem

    const emailDuplicado = this.usuarios.some(
      (u) => u.email.toLowerCase() === email && u.idUsuario !== this.editandoId,
    );

    if (emailDuplicado) {
      this.mensagemErro = 'Este e-mail já está cadastrado.';
      return;
    }

    // Exigir senha somente no cadastro

    if (this.editandoId === null) {
      if (!this.senhaValida) {
        this.mensagemErro = 'A senha não atende aos requisitos.';
        return;
      }

      if (!this.senhasIguais) {
        this.mensagemErro = 'As senhas não coincidem.';
        return;
      }
    }

    const editando = this.editandoId !== null;

    let requisicao: Observable<Usuario>;

    // Atualizar funcionário existente

    if (this.editandoId !== null) {
      const dados: UsuarioAtualizacao = {
        nome,
        cpf,
        email,
        telefone,
      };

      requisicao = this.usuarioService.atualizarUsuario(this.editandoId, dados);
    } else {
      // Cadastrar novo funcionário

      const dados: UsuarioCadastro = {
        nome,
        cpf,
        email,
        telefone,
        senha: this.formulario.senha,
        podeAnunciar: this.formulario.podeAnunciar,
      };

      requisicao = this.usuarioService.cadastrarUsuario(dados);
    }

    this.salvando = true;

    requisicao
      .pipe(
        finalize(() => {
          this.salvando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (usuario) => {
          if (editando) {
            this.atualizarNaLista(usuario);

            this.mensagemSucesso = 'Funcionário atualizado com sucesso!';
          } else {
            this.usuarios = [...this.usuarios, usuario];

            this.ordenarUsuarios();

            this.mensagemSucesso = 'Funcionário cadastrado com sucesso!';
          }

          this.fecharFormulario();
        },

        error: (erro) => {
          this.tratarErro(erro);
        },
      });
  }

  // ==========================================
  // EDITAR FUNCIONÁRIO
  // ==========================================

  editarUsuario(usuario: Usuario): void {
    if (this.salvando || this.processandoId !== null) {
      return;
    }

    this.editandoId = usuario.idUsuario;

    this.formulario = {
      nome: usuario.nome,
      cpf: this.exibirCpf(usuario.cpf),
      email: usuario.email,
      telefone: this.exibirTelefone(usuario.telefone),
      senha: '',
      confirmarSenha: '',
      podeAnunciar: usuario.podeAnunciar,
    };

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    this.mostrarSenha = false;
    this.mostrarConfirmarSenha = false;

    this.mostrarFormulario = true;
  }

  // ==========================================
  // ALTERAR PERMISSÃO DE ANÚNCIOS
  // ==========================================

  alterarPermissao(usuario: Usuario): void {
    if (this.processandoId !== null || this.salvando || this.carregando) {
      return;
    }

    const novaPermissao = !usuario.podeAnunciar;

    const acao = novaPermissao ? 'permitir' : 'bloquear';

    const confirmar = window.confirm(
      `Deseja realmente ${acao} a publicação de anúncios para ${usuario.nome}?`,
    );

    if (!confirmar) {
      return;
    }

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    this.processandoId = usuario.idUsuario;

    this.usuarioService
      .alterarPermissao(usuario.idUsuario, novaPermissao)
      .pipe(
        finalize(() => {
          this.processandoId = null;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (usuarioAtualizado) => {
          this.atualizarNaLista(usuarioAtualizado);

          this.mensagemSucesso = usuarioAtualizado.podeAnunciar
            ? 'Permissão para anunciar concedida com sucesso!'
            : 'Permissão para anunciar removida com sucesso!';
        },

        error: (erro) => {
          this.tratarErro(erro);
        },
      });
  }

  // ==========================================
  // ATIVAR E DESATIVAR FUNCIONÁRIO
  // ==========================================

  alterarStatus(usuario: Usuario): void {
    if (this.processandoId !== null || this.salvando || this.carregando) {
      return;
    }

    const novoStatus = !usuario.ativo;

    const acao = novoStatus ? 'ativar' : 'desativar';

    const confirmar = window.confirm(`Deseja realmente ${acao} o funcionário ${usuario.nome}?`);

    if (!confirmar) {
      return;
    }

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    this.processandoId = usuario.idUsuario;

    this.usuarioService
      .alterarStatus(usuario.idUsuario, novoStatus)
      .pipe(
        finalize(() => {
          this.processandoId = null;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (usuarioAtualizado) => {
          this.atualizarNaLista(usuarioAtualizado);

          this.mensagemSucesso = usuarioAtualizado.ativo
            ? 'Funcionário ativado com sucesso!'
            : 'Funcionário desativado com sucesso!';
        },

        error: (erro) => {
          this.tratarErro(erro);
        },
      });
  }

  // ==========================================
  // ATUALIZAR LISTAGEM
  // ==========================================

  private atualizarNaLista(usuario: Usuario): void {
    this.usuarios = this.usuarios.map((u) => (u.idUsuario === usuario.idUsuario ? usuario : u));

    this.ordenarUsuarios();
  }

  private ordenarUsuarios(): void {
    this.usuarios = [...this.usuarios].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  // ==========================================
  // TRATAMENTO DE ERROS DO BACKEND
  // ==========================================

  private tratarErro(erro: any): void {
    if (erro.status === 0) {
      this.mensagemErro = 'Não foi possível conectar ao servidor.';
    } else if (erro.status === 401) {
      this.mensagemErro = 'Sua sessão expirou. Entre novamente no sistema.';
    } else if (erro.status === 403) {
      this.mensagemErro =
        erro.error?.mensagem || 'Você não possui autorização para realizar esta operação.';
    } else if (erro.status === 404) {
      this.mensagemErro = erro.error?.mensagem || 'Funcionário não encontrado.';
    } else if (erro.status === 409) {
      this.mensagemErro = erro.error?.mensagem || 'CPF ou e-mail já cadastrado.';
    } else if (erro.status === 400) {
      const errosValidacao = erro.error?.errors;

      if (errosValidacao) {
        this.mensagemErro = Object.values(errosValidacao).flat().join(' ');
      } else {
        this.mensagemErro = erro.error?.mensagem || 'Verifique os dados informados.';
      }
    } else {
      this.mensagemErro = erro.error?.mensagem || 'Ocorreu um erro ao realizar a operação.';
    }

    this.cdr.markForCheck();
  }
}
