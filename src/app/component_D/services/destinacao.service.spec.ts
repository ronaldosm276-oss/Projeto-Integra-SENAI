import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DestinacaoService } from './destinacao.service';

describe('DestinacaoService', () => {
  let service: DestinacaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(DestinacaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends the API DTO shape and selected destination date', () => {
    service
      .registrar(
        {
          id_empresa_remetente: 12,
          id_empresa_destinataria: 20,
          tipo_destinacao: 'RECICLAGEM',
          data_destinacao: '2026-12-18T12:00:00.000Z',
        },
        [8],
      )
      .subscribe();

    const request = http.expectOne('/api/destinacoes');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      idEmpresaRemetente: 12,
      idEmpresaDestinataria: 20,
      tipoDestinacao: 'RECICLAGEM',
      dataDestinacao: '2026-12-18T12:00:00.000Z',
      idsNegociacoes: [8],
    });
    request.flush({ mensagem: 'Criada', idDestinacao: 3 });
  });

  it('maps destination data returned by the API to the view model', () => {
    let result: unknown;
    service.listar().subscribe((destinacoes) => (result = destinacoes));

    const request = http.expectOne('/api/destinacoes');
    request.flush([
      {
        idDestinacao: 3,
        idEmpresaRemetente: 12,
        nomeEmpresaRemetente: 'Remetente',
        idEmpresaDestinataria: 20,
        nomeEmpresaDestinataria: 'Destinatária',
        tipoDestinacao: 'RECICLAGEM',
        dataDestinacao: '2026-12-18T12:00:00',
        idsNegociacoes: [8],
      },
    ]);

    expect(result).toEqual([
      {
        id_destinacao: 3,
        id_empresa_remetente: 12,
        id_empresa_destinataria: 20,
        tipo_destinacao: 'RECICLAGEM',
        data_destinacao: '2026-12-18T12:00:00',
        empresa_remetente: 'Remetente',
        empresa_destinataria: 'Destinatária',
        ids_negociacoes: [8],
      },
    ]);
  });
});
