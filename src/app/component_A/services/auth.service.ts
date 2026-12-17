import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { UsuarioAutenticado } from '../models/usuario-autenticado.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly chaveSessao = 'respro_usuario';

  readonly usuario = signal<UsuarioAutenticado | null>(null);

  private readonly url = `${environment.apiUrl}/auth`;

  constructor() {
    this.restaurarSessao();
  }

  // ==========================================
  // REALIZAR LOGIN
  // ==========================================

  login(email: string, senha: string): Observable<UsuarioAutenticado> {
    return this.http.post<UsuarioAutenticado>(`${this.url}/login`, { email, senha }).pipe(
      tap((usuario) => {
        this.salvarSessao(usuario);
      }),
    );
  }

  // ==========================================
  // SALVAR SESSÃO
  // ==========================================

  private salvarSessao(usuario: UsuarioAutenticado): void {
    this.usuario.set(usuario);

    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.setItem(this.chaveSessao, JSON.stringify(usuario));
    }
  }

  // ==========================================
  // RESTAURAR SESSÃO
  // ==========================================

  private restaurarSessao(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const dados = sessionStorage.getItem(this.chaveSessao);

    if (!dados) {
      return;
    }

    try {
      const usuario: UsuarioAutenticado = JSON.parse(dados);

      const expiracao = new Date(usuario.expiracao).getTime();

      if (!usuario.token || !Number.isFinite(expiracao) || expiracao <= Date.now()) {
        this.limparSessao();
        return;
      }

      this.usuario.set(usuario);
    } catch {
      this.limparSessao();
    }
  }

  // ==========================================
  // RECUPERAR SESSÃO LOCAL
  // ==========================================

  recuperarSessao(): Observable<UsuarioAutenticado | null> {
    this.restaurarSessao();

    return of(this.estaAutenticado() ? this.usuario() : null);
  }

  // ==========================================
  // OBTER TOKEN JWT
  // ==========================================

  obterToken(): string | null {
    if (!this.estaAutenticado()) {
      return null;
    }

    return this.usuario()?.token ?? null;
  }

  // ==========================================
  // VERIFICAR AUTENTICAÇÃO
  // ==========================================

  estaAutenticado(): boolean {
    const usuario = this.usuario();

    if (!usuario?.token) {
      return false;
    }

    const expiracao = new Date(usuario.expiracao).getTime();

    if (!Number.isFinite(expiracao) || expiracao <= Date.now()) {
      this.encerrarSessaoInvalida(usuario.token);

      return false;
    }

    return true;
  }

  // ==========================================
  // VERIFICAR CARGO
  // ==========================================

  possuiCargo(cargo: string): boolean {
    return this.estaAutenticado() && this.usuario()?.cargo === cargo;
  }

  // ==========================================
  // VERIFICAR PERMISSÃO DE ANÚNCIOS
  // ==========================================

  podeAnunciar(): boolean {
    if (!this.estaAutenticado()) {
      return false;
    }

    const usuario = this.usuario();

    if (!usuario) {
      return false;
    }

    if (usuario.cargo === 'GESTOR') {
      return true;
    }

    if (usuario.cargo === 'OPERADOR') {
      return usuario.podeAnunciar === true;
    }

    return false;
  }

  // ==========================================
  // LIMPAR SESSÃO
  // ==========================================

  limparSessao(): void {
    this.usuario.set(null);

    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem(this.chaveSessao);
    }
  }

  // ==========================================
  // ENCERRAR SESSÃO INVÁLIDA
  // ==========================================

  encerrarSessaoInvalida(token: string): void {
    const usuarioAtual = this.usuario();

    // Evitar encerrar uma sessão nova por causa
    // de uma resposta atrasada de uma sessão antiga.

    if (!usuarioAtual || usuarioAtual.token !== token) {
      return;
    }

    // Remover os dados da sessão.

    this.limparSessao();

    // Redirecionar somente no navegador.

    if (isPlatformBrowser(this.platformId)) {
      void this.router.navigate(['/login'], {
        replaceUrl: true,
      });
    }
  }

  // ==========================================
  // LOGOUT
  // ==========================================

  sair(): Observable<void> {
    this.limparSessao();

    void this.router.navigate(['/login'], {
      replaceUrl: true,
    });

    return of(void 0);
  }

  // ==========================================
  // REDIRECIONAMENTO POR CARGO
  // ==========================================

  paginaInicial(cargo: string): string {
    if (cargo === 'ADMINISTRADOR') {
      return '/admin/solicitacoes';
    }

    if (cargo === 'GESTOR') {
      return '/gestor/painel';
    }

    if (cargo === 'OPERADOR') {
      return '/gestao-residuos/residuos';
    }

    return '/login';
  }
}
