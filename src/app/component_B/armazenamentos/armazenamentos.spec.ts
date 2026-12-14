import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Armazenamentos } from './armazenamentos';

describe('Armazenamentos', () => {
  let component: Armazenamentos;
  let fixture: ComponentFixture<Armazenamentos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [Armazenamentos],
    }).compileComponents();

    fixture = TestBed.createComponent(Armazenamentos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
