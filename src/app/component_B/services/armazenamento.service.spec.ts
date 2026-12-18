import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../component_A/services/auth.service';
import { ArmazenamentoService } from './armazenamento.service';

describe('ArmazenamentoService', () => {
  let service: ArmazenamentoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(ArmazenamentoService);
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService).usuario.set({
      mensagem: 'ok',
      token: 'token',
      idUsuario: 4,
      idEmpresa: 12,
      nome: 'Gestor',
      email: 'gestor@example.test',
      cargo: 'GESTOR',
      podeAnunciar: true,
      expiracao: new Date(Date.now() + 60_000).toISOString(),
    });
  });

  afterEach(() => http.verify());

  it('loads storage locations for the signed-in company', () => {
    service.listar().subscribe();

    const request = http.expectOne(
      (item) => item.url === '/api/locais-armazenamento' && item.params.get('idEmpresa') === '12',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('creates a location with the signed-in company id', () => {
    service.adicionar({ nome: 'Galpão', descricao: 'Principal' }).subscribe();

    const request = http.expectOne('/api/locais-armazenamento');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      nome: 'Galpão',
      descricao: 'Principal',
      idEmpresa: 12,
    });
    request.flush({});
  });
});
