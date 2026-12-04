import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Login } from './component_A/login/login';
import { Marketplace } from './component_C/marketplace/marketplace';
import { NotFound } from './not-found';

describe('Rotas da aplicação', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }),
  );
  it('abre o login', async () => {
    const harness = await RouterTestingHarness.create();
    expect(await harness.navigateByUrl('/', Login)).toBeInstanceOf(Login);
  });
  it('abre o marketplace público', async () => {
    const harness = await RouterTestingHarness.create();
    expect(await harness.navigateByUrl('/marketplace', Marketplace)).toBeInstanceOf(Marketplace);
  });
  it('mostra página não encontrada', async () => {
    const harness = await RouterTestingHarness.create();
    expect(await harness.navigateByUrl('/caminho-inexistente', NotFound)).toBeInstanceOf(NotFound);
  });
});
