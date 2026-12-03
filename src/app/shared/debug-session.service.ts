
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

import {
  DemoDataService,
  DemoRole,
  DemoSession
} from './demo-data.service';

export const DEMO_SESSION_KEY = 'resicontrol_demo_session';

@Injectable({
  providedIn: 'root'
})
export class DebugSessionService {

  session = signal<DemoSession | null>(null);

  constructor(
    private router: Router,
    private dados: DemoDataService
  ) {
    const sessaoSalva = localStorage.getItem(DEMO_SESSION_KEY);

    if (sessaoSalva) {
      try {
        const sessao: DemoSession = JSON.parse(sessaoSalva);

        if (['GESTOR', 'OPERADOR', 'ADMINISTRADOR'].includes(sessao.cargo)) {
          this.session.set(sessao);
        }
      } catch {
        localStorage.removeItem(DEMO_SESSION_KEY);
      }
    }
  }

  // Login temporário pelo e-mail.
  enterWithEmail(email: string): boolean {

    const usuario = this.dados.collection('users').find(
      u => u.email.toLowerCase() === email.trim().toLowerCase() && u.ativo
    );

    if (!usuario) {
      return false;
    }

    const empresa = this.dados.collection('companies').find(
      e => e.idEmpresa === usuario.idEmpresa
    );

    if (!empresa) {
      return false;
    }

    const administrador = usuario.cargo === 'ADMINISTRADOR';

    const sessao: DemoSession = {
      userId: usuario.idUsuario,
      companyId: administrador ? null : empresa.idEmpresa,
      name: usuario.nome,
      companyName: administrador ? null : empresa.nomeFantasia,
      cargo: usuario.cargo,
      scope: administrador ? 'global' : 'company'
    };

    this.salvarSessao(sessao);

    return true;
  }

  // Permite testar os três perfis sem uma API.
  enterAs(cargo: DemoRole): void {

    let sessao: DemoSession;

    if (cargo === 'ADMINISTRADOR') {

      sessao = {
        userId: 99,
        companyId: null,
        name: 'Admin ResPro',
        companyName: null,
        cargo: 'ADMINISTRADOR',
        scope: 'global'
      };

    } else {

      sessao = {
        userId: cargo === 'GESTOR' ? 1 : 2,
        companyId: 1,
        name: cargo === 'GESTOR' ? 'Ana Costa' : 'Rafael Lima',
        companyName: 'EcoVerde',
        cargo: cargo,
        scope: 'company'
      };

    }

    this.salvarSessao(sessao);
  }

  // Salva o usuário logado.
  private salvarSessao(sessao: DemoSession): void {

    this.session.set(sessao);

    localStorage.setItem(
      DEMO_SESSION_KEY,
      JSON.stringify(sessao)
    );

    this.router.navigateByUrl(
      this.paginaInicial(sessao.cargo)
    );
  }

  // Define a página inicial de cada perfil.
  paginaInicial(cargo: DemoRole): string {

    if (cargo === 'ADMINISTRADOR') {
      return '/admin/painel';
    }

    if (cargo === 'GESTOR') {
      return '/gestor/painel';
    }

    return '/gestao-residuos/residuos';
  }

  // Encerra a sessão.
  endSession(): void {

    this.session.set(null);

    localStorage.removeItem(DEMO_SESSION_KEY);

    this.router.navigate(['/login']);
  }

  // Restaura os dados fictícios.
  restoreDemoEnvironment(): void {

    this.dados.restoreSeed();

    this.endSession();
  }

}
