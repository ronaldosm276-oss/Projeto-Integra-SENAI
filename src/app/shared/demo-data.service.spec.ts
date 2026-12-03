import { TestBed } from '@angular/core/testing';
import { DemoDataService, DEMO_STORAGE_KEYS } from './demo-data.service';

describe('DemoDataService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('seeds related demo records once and persists them', () => {
    const service = TestBed.inject(DemoDataService);
    const data = service.data();
    expect(data.companies.length).toBeGreaterThanOrEqual(3);
    expect(data.users.every((user) => data.companies.some((company) => company.idEmpresa === user.idEmpresa))).toBe(true);
    expect(data.batches.every((batch) => data.wastes.some((waste) => waste.idResiduo === batch.idResiduo))).toBe(true);
    expect(JSON.parse(localStorage.getItem(DEMO_STORAGE_KEYS.listings) ?? '[]')).toHaveLength(data.listings.length);
  });

  it('preserves edits on initialize and restores the seed only on request', () => {
    const service = TestBed.inject(DemoDataService);
    const changed = service.collection('companies').slice(1);
    service.save('companies', changed);
    service.initialize();
    expect(service.collection('companies')).toHaveLength(2);
    service.restoreSeed();
    expect(service.collection('companies')).toHaveLength(3);
  });
});
