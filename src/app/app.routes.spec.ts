import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { Empresas } from './component_A/empresas/empresas';
import { PaginaGestao } from './component_B/pagina-gestao/pagina-gestao';
import { Marketplace } from './component_C/marketplace/marketplace';
import { Negociacoes } from './component_D/negociacoes/negociacoes';

describe('rotas integradas', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient()],
    }).compileComponents();
  });

  it('abre o marketplace pela URL direta', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/marketplace', Marketplace);

    expect(page).toBeInstanceOf(Marketplace);
  });

  it('abre a área de resíduos dentro da gestão', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/gestao-residuos/residuos', PaginaGestao);

    expect(page).toBeInstanceOf(PaginaGestao);
    expect(harness.routeNativeElement?.querySelector('app-residuos')).not.toBeNull();
  });

  it('abre o cadastro de empresas pela URL direta', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/cadastro-empresa', Empresas);

    expect(page).toBeInstanceOf(Empresas);
  });

  it('abre negociações pela URL direta', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/negociacoes', Negociacoes);

    expect(page).toBeInstanceOf(Negociacoes);
  });

  it('leva o caminho inicial ao marketplace', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/', Marketplace);

    expect(page).toBeInstanceOf(Marketplace);
  });

  it('redireciona um caminho desconhecido ao marketplace', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/caminho-inexistente', Marketplace);

    expect(page).toBeInstanceOf(Marketplace);
  });
});
