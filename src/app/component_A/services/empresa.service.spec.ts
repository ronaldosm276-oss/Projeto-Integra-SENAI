import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EmpresaService } from './empresa.service';

describe('EmpresaService', () => {
  let service: EmpresaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EmpresaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the registration request to the companies API route', () => {
    const dados = {
      empresa: {
        razaoSocial: 'Empresa',
        nomeFantasia: 'Empresa',
        cnpj: '12345678000199',
        email: 'empresa@example.test',
        telefone: '11999999999',
        cep: '01001000',
        logradouro: 'Rua A',
        numero: '1',
        bairro: 'Centro',
        cidade: 'São Paulo',
        estado: 'SP',
      },
      gestor: {
        nome: 'Gestor',
        cpf: '12345678901',
        email: 'gestor@example.test',
        telefone: '11999999999',
        senha: 'Senha-forte1!',
      },
    };

    service.cadastrarSolicitacao(dados).subscribe();

    const request = http.expectOne('/api/empresas');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(dados);
    request.flush({ mensagem: 'Solicitação enviada', idEmpresa: 3, situacao: 'PENDENTE' });
  });
});
