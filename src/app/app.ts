import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DebugSessionService } from './shared/debug-session.service';
import { NAVIGATION_BY_ROLE, PUBLIC_NAVIGATION, type NavigationItem } from './shared/navigation.config';
import type { DemoRole } from './shared/demo-data.service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(DebugSessionService);
  protected sidebarCompacta = false;
  protected menuMobileAberto = false;
  protected debugProfilesAberto = false;

  protected get navigationItems(): NavigationItem[] {
    const session = this.auth.session();
    return session ? NAVIGATION_BY_ROLE[session.cargo] : PUBLIC_NAVIGATION;
  }

  protected get brandRoute(): string {
    const role = this.auth.session()?.cargo;
    return role === 'OPERADOR' ? '/gestao-residuos/residuos' : role ? '/gestor/painel' : '/login';
  }

  protected alternarSidebar(): void {
    this.sidebarCompacta = !this.sidebarCompacta;
  }

  protected alternarMenuMobile(): void {
    this.menuMobileAberto = !this.menuMobileAberto;
  }

  protected fecharMenuMobile(): void {
    this.menuMobileAberto = false;
  }

  protected alternarPerfisDebug(): void {
    if (this.sidebarCompacta) this.sidebarCompacta = false;
    this.debugProfilesAberto = !this.debugProfilesAberto;
  }
  protected entrarPerfilDebug(role: DemoRole): void {
    this.debugProfilesAberto = false;
    this.fecharMenuMobile();
    this.auth.enterAs(role);
  }

  protected sair(): void {
    if (window.confirm('Deseja sair do perfil demonstrativo atual? Os dados de teste serão preservados.')) {
      this.auth.endSession();
    }
  }

  protected restaurarDados(): void {
    const confirmed = window.confirm('Restaurar a população inicial? Os dados de demonstração modificados serão substituídos.');
    if (confirmed) this.auth.restoreDemoEnvironment();
  }
}
