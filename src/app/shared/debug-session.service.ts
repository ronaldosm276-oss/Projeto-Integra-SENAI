import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DemoDataService, type DemoRole, type DemoSession } from './demo-data.service';
import { HOME_BY_ROLE } from './navigation.config';

export const DEMO_SESSION_KEY = 'resicontrol_demo_session';

const DEMO_PROFILES: Record<DemoRole, Omit<DemoSession, 'scope' | 'cargo'>> = {
  OPERADOR: { userId: 2, companyId: 1, name: 'Rafael Lima', companyName: 'EcoVerde' },
  GESTOR: { userId: 1, companyId: 1, name: 'Ana Costa', companyName: 'EcoVerde' },
  ADMINISTRADOR: { userId: 99, companyId: null, name: 'Admin ResiControl', companyName: null },
};

@Injectable({ providedIn: 'root' })
export class DebugSessionService {
  private readonly router = inject(Router);
  private readonly demoData = inject(DemoDataService);
  readonly session = signal<DemoSession | null>(this.loadSession());

  enterAs(role: DemoRole): void {
    const profile = DEMO_PROFILES[role];
    const session: DemoSession = {
      ...profile,
      cargo: role,
      scope: role === 'ADMINISTRADOR' ? 'global' : 'company',
    };
    this.session.set(session);
    this.writeSession(session);
    void this.router.navigateByUrl(role === 'OPERADOR' ? '/gestao-residuos/residuos' : '/gestor/painel');
    void this.router.navigateByUrl(HOME_BY_ROLE[role]);
  }

  endSession(): void {
    this.session.set(null);
    try {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // Sessão em memória encerrada mesmo sem acesso ao armazenamento.
    }
    void this.router.navigateByUrl('/login');
  }

  restoreDemoEnvironment(): void {
    this.demoData.restoreSeed();
    this.endSession();
  }

  private loadSession(): DemoSession | null {
    try {
      const stored = localStorage.getItem(DEMO_SESSION_KEY);
      if (!stored) return null;
      const session = JSON.parse(stored) as DemoSession;
      if (!['OPERADOR', 'GESTOR', 'ADMINISTRADOR'].includes(session.cargo)) return null;
      return session;
    } catch {
      return null;
    }
  }

  private writeSession(session: DemoSession): void {
    try {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
    } catch {
      // O perfil selecionado continua ativo em memória nesta sessão do navegador.
    }
  }
}
