import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../component_A/services/auth.service';
import { NegociacaoService } from './negociacao.service';

describe('NegociacaoService', () => {
  let service: NegociacaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(NegociacaoService);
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

  it('sends a negotiation request with the authenticated company and backend property names', () => {
    let response: unknown;
    service
      .criar({
        id_anuncio: 21,
        quantidade_solicitada: 3,
        valor_negociado: 50,
        forma_pagamento: 'PIX',
      })
      .subscribe((result) => (response = result));

    const request = http.expectOne('/api/negociacoes');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      idAnuncio: 21,
      idEmpresaSolicitante: 12,
      quantidadeSolicitada: 3,
      valorNegociado: 50,
      formaPagamento: 'PIX',
    });
    request.flush({ mensagem: 'Criada', id: 8 });
    expect(response).toEqual({ mensagem: 'Criada', id: 8 });
  });

  it('uses the backend status action and company responsibility contract', () => {
    service.atualizarStatus(8, 'ACEITA').subscribe();

    const request = http.expectOne('/api/negociacoes/8/aceitar');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ idEmpresaResponsavel: 12 });
    request.flush({});
  });

  it('updates payment using the backend payment DTO', () => {
    service.definirPagamento(8, 50, 'PIX').subscribe();

    const request = http.expectOne('/api/negociacoes/8/pagamento');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({
      idEmpresaResponsavel: 12,
      valorNegociado: 50,
      formaPagamento: 'PIX',
    });
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('loads items from the dedicated items endpoint and maps the response', () => {
    let result: unknown;
    service.itens(8).subscribe((items) => (result = items));

    const request = http.expectOne('/api/itens-negociacao/negociacao/8');
    request.flush([
      {
        idItem: 2,
        idNegociacao: 8,
        idLote: 11,
        nomeResiduo: 'Papel',
        unidadeMedida: 'kg',
        quantidade: 3,
      },
    ]);

    expect(result).toEqual([
      {
        id_item: 2,
        id_negociacao: 8,
        id_lote: 11,
        nome_residuo: 'Papel',
        quantidade: 3,
      },
    ]);
  });
});
