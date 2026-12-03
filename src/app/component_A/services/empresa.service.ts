import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Empresa } from '../models/empresa.model';

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://localhost:7000/api/Empresa';

  // Listar empresas
  listarEmpresas(): Observable<Empresa[]> {
    return this.http.get<Empresa[]>(this.apiUrl);
  }

  // Buscar empresa pelo ID
  buscarEmpresa(id: number): Observable<Empresa> {
    return this.http.get<Empresa>(`${this.apiUrl}/${id}`);
  }

  // Cadastrar empresa
  cadastrarEmpresa(empresa: Empresa): Observable<Empresa> {
    return this.http.post<Empresa>(this.apiUrl, empresa);
  }

  // Atualizar empresa
  atualizarEmpresa(
    id: number,
    empresa: Empresa
  ): Observable<Empresa> {
    return this.http.put<Empresa>(
      `${this.apiUrl}/${id}`,
      empresa
    );
  }
}