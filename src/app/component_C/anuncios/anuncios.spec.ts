import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Anuncios } from './anuncios';

describe('Anuncios', () => {
  let component: Anuncios;
  let fixture: ComponentFixture<Anuncios>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Anuncios],
      providers: [provideRouter([])],
    })
      .compileComponents();

    fixture = TestBed.createComponent(Anuncios);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
