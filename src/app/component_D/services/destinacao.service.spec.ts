import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DestinacaoService } from './destinacao.service';

describe('DestinacaoService', () => {
  let service: DestinacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(DestinacaoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
