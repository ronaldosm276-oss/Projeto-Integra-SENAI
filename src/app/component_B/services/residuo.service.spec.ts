import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ResiduoService } from './residuo.service';

describe('ResiduoService', () => {
  let service: ResiduoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(ResiduoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
