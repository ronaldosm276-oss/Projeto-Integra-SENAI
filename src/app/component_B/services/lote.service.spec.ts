import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../component_A/services/auth.service';
import { LoteService } from './lote.service';

describe('LoteService', () => {
  let service: LoteService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(LoteService);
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

  it('maps the backend lot response and applies the company filter', () => {
    let result: unknown;
    service.listar().subscribe((lotes) => (result = lotes));

    const request = http.expectOne(
      (item) => item.url === '/api/lotes' && item.params.get('idEmpresa') === '12',
    );
    request.flush([
      {
        idLote: 8,
        idResiduo: 3,
        nomeResiduo: 'Papel',
        classificacao: 'NAO_PERIGOSO',
        unidadeMedida: 'kg',
        idEmpresa: 12,
        idLocalArmazenamento: 5,
        nomeLocalArmazenamento: 'Galpão',
        quantidadeInicial: 100,
        dataGeracao: '2026-12-18',
        statusReaproveitamento: 'ELEGIVEL',
        quantidadeLivre: 75,
        possuiAnuncios: true,
        possuiNegociacoes: false,
      },
    ]);

    expect(result).toEqual([
      expect.objectContaining({
        idLote: 8,
        quantidadeLivre: 75,
        residuo: expect.objectContaining({ nome: 'Papel', unidadeMedida: 'kg' }),
      }),
    ]);
  });
});
