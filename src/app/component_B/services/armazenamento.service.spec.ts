import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ArmazenamentoService } from './armazenamento.service';

describe('ArmazenamentoService', () => {
  let service: ArmazenamentoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(ArmazenamentoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
