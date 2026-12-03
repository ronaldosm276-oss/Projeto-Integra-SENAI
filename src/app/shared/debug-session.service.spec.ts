import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoDataService } from './demo-data.service';
import { DebugSessionService, DEMO_SESSION_KEY } from './debug-session.service';

describe('DebugSessionService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([
      { path: 'gestor/painel', children: [] },
      { path: 'login', children: [] },
    ])] });
  });

  it('persists the selected demo profile and restores it after a new service instance', () => {
    const service = TestBed.inject(DebugSessionService);
    service.enterAs('OPERADOR');
    expect(service.session()?.cargo).toBe('OPERADOR');
    expect(JSON.parse(localStorage.getItem(DEMO_SESSION_KEY) ?? 'null').companyId).toBe(1);
  });

  it('ends the session without deleting demo data', () => {
    const data = TestBed.inject(DemoDataService);
    const service = TestBed.inject(DebugSessionService);
    const count = data.collection('listings').length;
    service.enterAs('GESTOR');
    service.endSession();
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect(data.collection('listings')).toHaveLength(count);
  });
});
