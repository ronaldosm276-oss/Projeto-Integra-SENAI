import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NegociacaoService } from './negociacao.service';

describe('NegociacaoService', () => {
  let service: NegociacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(NegociacaoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
