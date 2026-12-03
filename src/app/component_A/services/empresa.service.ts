import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DemoDataService, type DemoCompany } from '../../shared/demo-data.service';
import { Empresa } from '../models/empresa.model';

@Injectable({ providedIn: 'root' })
export class EmpresaService {
  private readonly demoData = inject(DemoDataService);

  listarEmpresas(): Observable<Empresa[]> {
    return of(this.demoData.collection('companies'));
  }

  buscarEmpresa(id: number): Observable<Empresa> {
    return of(this.demoData.collection('companies').find((item) => item.idEmpresa === id) as Empresa);
  }

  cadastrarEmpresa(empresa: Empresa): Observable<Empresa> {
    const criada: DemoCompany = { ...empresa, idEmpresa: this.demoData.nextId('companies'), ativo: empresa.ativo ?? true, dataCadastro: empresa.dataCadastro || new Date().toISOString() };
    this.demoData.save('companies', [...this.demoData.collection('companies'), criada]);
    return of(criada);
  }

  atualizarEmpresa(id: number, empresa: Empresa): Observable<Empresa> {
    const atualizadas = this.demoData.collection('companies').map((item) => item.idEmpresa === id ? { ...item, ...empresa } : item);
    this.demoData.save('companies', atualizadas);
    return of(empresa);
  }
}
