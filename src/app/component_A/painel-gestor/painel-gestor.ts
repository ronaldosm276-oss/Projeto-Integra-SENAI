import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { UsuarioService } from '../services/usuario.service';
import { Usuario } from '../models/usuario.model';

@Component({
  selector: 'app-painel-gestor',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './painel-gestor.html',
  styleUrl: './painel-gestor.css',
})
export class PainelGestor implements OnInit {

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);

  // ==========================================
  // DADOS DO GESTOR AUTENTICADO
  // ==========================================

  get gestor() {
    const usuario = this.authService.usuario();

    return {
      nome: usuario?.nome ?? 'Gestor',
      email: usuario?.email ?? '',
      cargo: usuario?.cargo ?? 'GESTOR',
      empresa: usuario?.idEmpresa
        ? `Empresa #${usuario.idEmpresa}`
        : 'Minha empresa',
    };
  }

  get estaNaPaginaDeUsuarios(): boolean {
    return this.router.url.startsWith('/gestor/painel/usuarios');
  }

  // ==========================================
  // DADOS DOS USUÁRIOS
  // ==========================================

  private readonly usuariosState = signal<Usuario[]>([]);
  get usuarios(): Usuario[] {
    return this.usuariosState();
  }
  set usuarios(valor: Usuario[]) {
    this.usuariosState.set(valor);
  }

  private readonly carregandoState = signal<boolean>(false);
  get carregando(): boolean {
    return this.carregandoState();
  }
  set carregando(valor: boolean) {
    this.carregandoState.set(valor);
  }
  private readonly erroState = signal<string>('');
  get erro(): string {
    return this.erroState();
  }
  set erro(valor: string) {
    this.erroState.set(valor);
  }
  mensagemAviso = '';

  ngOnInit(): void {
    if (!this.estaNaPaginaDeUsuarios) {
      this.carregarUsuarios();
    }
  }

  carregarUsuarios(): void {
    this.carregando = true;
    this.erro = '';

    this.usuarioService.listarUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios ?? [];
        this.carregando = false;
      },
      error: () => {
        this.usuarios = [];
        this.erro = 'Não foi possível carregar os usuários. Verifique a conexão com a API.';
        this.carregando = false;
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
    return this.usuarios.filter(usuario => usuario.ativo).length;
  }

  get usuariosInativos(): number {
    return this.usuarios.filter(usuario => !usuario.ativo).length;
  }

  get usuariosPodemAnunciar(): number {
    return this.usuarios.filter(usuario => usuario.podeAnunciar).length;
  }

  get quantidadeSemPermissaoAnuncio(): number {
    return this.usuarios.filter(usuario => !usuario.podeAnunciar).length;
  }

  get percentualUsuariosAtivos(): number {
    return this.calcularPercentual(this.usuariosAtivos);
  }

  get percentualUsuariosInativos(): number {
    return this.calcularPercentual(this.usuariosInativos);
  }

  get percentualPodemAnunciar(): number {
    return this.calcularPercentual(this.usuariosPodemAnunciar);
  }

  get percentualSemPermissaoAnuncio(): number {
    return this.calcularPercentual(this.quantidadeSemPermissaoAnuncio);
  }

  private calcularPercentual(quantidade: number): number {
    if (this.totalUsuarios === 0) {
      return 0;
    }

    return Math.round((quantidade / this.totalUsuarios) * 100);
  }

  get possuiUsuarios(): boolean {
    return this.totalUsuarios > 0;
  }

  // ==========================================
  // DISTRIBUIÇÃO POR CARGO
  // ==========================================

  get distribuicaoCargos(): {
    cargo: string;
    quantidade: number;
    percentual: number;
  }[] {
    const grupos = new Map<string, number>();

    for (const usuario of this.usuarios) {
      const cargo = usuario.cargo || 'Não informado';

      grupos.set(
        cargo,
        (grupos.get(cargo) ?? 0) + 1
      );
    }

    return Array.from(grupos.entries())
      .map(([cargo, quantidade]) => ({
        cargo,
        quantidade,
        percentual: this.calcularPercentual(quantidade),
      }))
      .sort((a, b) => b.quantidade - a.quantidade);
  }

  // ==========================================
  // USUÁRIOS RECENTES
  // ==========================================

  get usuariosRecentes(): Usuario[] {
    return [...this.usuarios]
      .sort((a, b) => {
        const dataA = new Date(a.dataCadastro).getTime();
        const dataB = new Date(b.dataCadastro).getTime();

        return dataB - dataA;
      })
      .slice(0, 5);
  }

  // ==========================================
  // INFORMAÇÕES DA INTERFACE
  // ==========================================

  get iniciaisGestor(): string {
    return this.gestor.nome
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(nome => nome.charAt(0).toUpperCase())
      .join('');
  }

  get dataAtual(): Date {
    return new Date();
  }

  // ==========================================
  // NAVEGAÇÃO
  // ==========================================

  gerenciarUsuarios(): void {
    this.router.navigate(['/gestor/painel/usuarios']);
  }

  acessarResiduos(): void {
    this.mensagemAviso = 'O acesso ao módulo de resíduos ainda não está disponível nesta rota.';
  }

  acessarMarketplace(): void {
    this.mensagemAviso = 'O acesso ao marketplace ainda não está disponível nesta rota.';
  }

  acessarNegociacoes(): void {
    this.mensagemAviso = 'O acesso às negociações ainda não está disponível nesta rota.';
  }

  // ==========================================
  // AVISOS
  // ==========================================

  fecharAviso(): void {
    this.mensagemAviso = '';
  }

  // ==========================================
  // SAIR DA CONTA
  // ==========================================

  sair(): void {
    this.authService.sair().subscribe();
  }
}