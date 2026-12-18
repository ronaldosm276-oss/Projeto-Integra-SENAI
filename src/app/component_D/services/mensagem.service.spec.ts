import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../component_A/services/auth.service';
import { MensagemService } from './mensagem.service';

describe('MensagemService', () => {
  let service: MensagemService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(MensagemService);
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

  it('sends the message using the DTO names and logged-in user id', () => {
    service.enviar(8, 'Olá').subscribe();

    const request = http.expectOne('/api/mensagens');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      idNegociacao: 8,
      idUsuario: 4,
      conteudo: 'Olá',
    });
    request.flush({
      idMensagem: 9,
      idNegociacao: 8,
      idUsuario: 4,
      nomeUsuario: 'Gestor',
      conteudo: 'Olá',
      dataEnvio: '2026-12-18T12:00:00',
    });
  });

  it('includes the signed-in user in message history queries', () => {
    service.listarPorNegociacao(8).subscribe();

    const request = http.expectOne(
      (item) =>
        item.url === '/api/mensagens/negociacao/8' && item.params.get('idUsuario') === '4',
    );
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });
});
