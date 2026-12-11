import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Negociacoes } from './negociacoes';

describe('Negociacoes', () => {
  let component: Negociacoes;
  let fixture: ComponentFixture<Negociacoes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Negociacoes]
    })
      .compileComponents();

    fixture = TestBed.createComponent(Negociacoes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
