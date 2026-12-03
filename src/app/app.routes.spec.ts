import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { Empresas } from './component_A/empresas/empresas';
import { Login } from './component_A/login/login';
import { PainelGestor } from './component_A/painel-gestor/painel-gestor';
import { Residuos } from './component_B/residuos/residuos';
import { PaginaGestao } from './component_B/pagina-gestao/pagina-gestao';
import { Marketplace } from './component_C/marketplace/marketplace';
import { Negociacoes } from './component_D/negociacoes/negociacoes';
import { NotFound } from './not-found';
import { DEMO_SESSION_KEY } from './shared/debug-session.service';
import type { DemoRole, DemoSession } from './shared/demo-data.service';

const sessionFor = (cargo: DemoRole): DemoSession => ({
  userId: cargo === 'ADMINISTRADOR' ? 99 : cargo === 'GESTOR' ? 1 : 2,
  companyId: cargo === 'ADMINISTRADOR' ? null : 1,
  name: cargo === 'ADMINISTRADOR' ? 'Admin ResiControl' : cargo === 'GESTOR' ? 'Ana Costa' : 'Rafael Lima',
  companyName: cargo === 'ADMINISTRADOR' ? null : 'EcoVerde',
  cargo,
  scope: cargo === 'ADMINISTRADOR' ? 'global' : 'company',
});

const selecionarPerfil = (cargo: DemoRole): void => {
  localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(sessionFor(cargo)));
};

describe('rotas e acesso demonstrativo', () => {
  beforeEach(async () => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient()],
    }).compileComponents();
  });

  it('abre o Marketplace público pela URL direta', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/marketplace', Marketplace);

    expect(page).toBeInstanceOf(Marketplace);
  });

  it('operador acessa os módulos de resíduos', async () => {
    selecionarPerfil('OPERADOR');
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/gestao-residuos/residuos', Residuos);

    expect(page).toBeInstanceOf(Residuos);
    expect(harness.routeNativeElement?.querySelector('section.panel')).not.toBeNull();
  });

  it('administrador acessa o cadastro global de empresas', async () => {
    selecionarPerfil('ADMINISTRADOR');
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/cadastro-empresa', Empresas);

    expect(page).toBeInstanceOf(Empresas);
  });

  it('gestor acessa negociações', async () => {
    selecionarPerfil('GESTOR');
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/negociacoes', Negociacoes);

    expect(page).toBeInstanceOf(Negociacoes);
  });

  it('manda visitante para login ao abrir uma rota privada', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/gestao-residuos/residuos', Login);

    expect(page).toBeInstanceOf(Login);
  });

  it('abre login quando a aplicação inicia sem sessão', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/', Login);

    expect(page).toBeInstanceOf(Login);
  });

  it('manda operador de uma rota de gestor para resíduos', async () => {
    selecionarPerfil('OPERADOR');
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/negociacoes', Residuos);

    expect(page).toBeInstanceOf(Residuos);
  });

  it('mostra 404 para uma rota desconhecida', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/caminho-inexistente', NotFound);

    expect(page).toBeInstanceOf(NotFound);
  });
});
