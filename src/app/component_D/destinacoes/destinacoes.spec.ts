import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Destinacoes } from './destinacoes';

describe('Destinacoes', () => {
  let component: Destinacoes;
  let fixture: ComponentFixture<Destinacoes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Destinacoes]
    })
      .compileComponents();

    fixture = TestBed.createComponent(Destinacoes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
