
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {

  beforeEach(async () => {

    localStorage.removeItem('resicontrol_demo_session');

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])]
    }).compileComponents();

  });

  it('deve criar a aplicação', () => {

    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();

  });

  it('deve exibir o nome ResPro', () => {

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('.sidebar h1')?.textContent)
      .toContain('ResPro');

  });

});
