import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PainelOperador } from './painel-operador';

describe('PainelOperador', () => {
  let component: PainelOperador;
  let fixture: ComponentFixture<PainelOperador>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PainelOperador],
    }).compileComponents();

    fixture = TestBed.createComponent(PainelOperador);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
