import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaginaGestao } from './pagina-gestao';

describe('PaginaGestao', () => {
  let component: PaginaGestao;
  let fixture: ComponentFixture<PaginaGestao>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaGestao],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginaGestao);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
