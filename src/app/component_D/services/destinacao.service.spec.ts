import { TestBed } from '@angular/core/testing';
import { DestinacaoService } from './destinacao.service';

describe('DestinacaoService', () => {
  let service: DestinacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DestinacaoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
