import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Mensagens } from './mensagens';

describe('Mensagens', () => {
  let component: Mensagens;
  let fixture: ComponentFixture<Mensagens>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Mensagens],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Mensagens);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
