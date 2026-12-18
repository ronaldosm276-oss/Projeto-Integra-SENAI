import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../component_A/services/auth.service';
import { ResiduoService } from './residuo.service';

describe('ResiduoService', () => {
  let service: ResiduoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(ResiduoService);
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

  it('filters residue queries to the signed-in company and maps the photo URL', () => {
    let result: unknown;
    service.listar(true).subscribe((residuos) => (result = residuos));

    const request = http.expectOne(
      (item) =>
        item.url === '/api/residuos' &&
        item.params.get('idEmpresa') === '12' &&
        item.params.get('incluirInativos') === 'true',
    );
    request.flush([
      {
        idResiduo: 3,
        idUsuario: 4,
        idLocalArmazenamento: 5,
        nome: 'Papel',
        descricao: 'Papel reciclável',
        classificacao: 'NAO_PERIGOSO',
        unidadeMedida: 'kg',
        dataCadastro: '2026-12-18T12:00:00',
        ativo: true,
        imagemUrl: '/api/imagens/uploads/foto.jpg',
      },
    ]);

    expect(result).toEqual([
      expect.objectContaining({
        idResiduo: 3,
        imagens: [{ idImagem: 3, url: '/api/imagens/uploads/foto.jpg' }],
      }),
    ]);
  });

  it('sends residue data and photo as multipart form data with the authenticated user id', () => {
    const foto = new File(['image'], 'residuo.png', { type: 'image/png' });
    service
      .adicionar(
        {
          nome: 'Papel',
          descricao: 'Papel reciclável',
          classificacao: 'NAO_PERIGOSO',
          unidadeMedida: 'kg',
          idLocalArmazenamento: 5,
        },
        foto,
      )
      .subscribe();

    const request = http.expectOne('/api/residuos');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeInstanceOf(FormData);
    const form = request.request.body as FormData;
    expect(form.get('idUsuario')).toBe('4');
    expect(form.get('idLocalArmazenamento')).toBe('5');
    expect(form.get('foto')).toBe(foto);
    request.flush({
      idResiduo: 3,
      idUsuario: 4,
      idLocalArmazenamento: 5,
      nome: 'Papel',
      descricao: 'Papel reciclável',
      classificacao: 'NAO_PERIGOSO',
      unidadeMedida: 'kg',
      dataCadastro: '2026-12-18T12:00:00',
      ativo: true,
      imagemUrl: '/api/imagens/uploads/foto.jpg',
    });
  });

  it('changes residue activation through the backend active route', () => {
    service.alterarAtivo(3, false).subscribe();

    const request = http.expectOne('/api/residuos/3/ativo');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ ativo: false });
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
