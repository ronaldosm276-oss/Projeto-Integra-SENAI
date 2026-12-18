import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../component_A/services/auth.service';
import { Armazenamento, NovoArmazenamento } from '../models/armazenamento.model';

@Injectable({ providedIn: 'root' })
export class ArmazenamentoService {
  private readonly url = `${environment.apiUrl}/locais-armazenamento`;

  constructor(
    private readonly http: HttpClient,
    private readonly auth: AuthService,
  ) {}

  listar(): Observable<Armazenamento[]> {
    const idEmpresa = this.auth.usuario()?.idEmpresa;
    if (idEmpresa == null) {
      return throwError(() => new Error('Sessão inválida: empresa não identificada.'));
    }

    return this.http.get<Armazenamento[]>(this.url, {
      params: new HttpParams().set('idEmpresa', idEmpresa),
    });
  }

  adicionar(dados: NovoArmazenamento): Observable<Armazenamento> {
    const idEmpresa = this.auth.usuario()?.idEmpresa;
    if (idEmpresa == null) {
      return throwError(() => new Error('Sessão inválida: empresa não identificada.'));
    }

    return this.http.post<Armazenamento>(this.url, { ...dados, idEmpresa });
  }

  atualizar(id: number, dados: NovoArmazenamento): Observable<Armazenamento> {
    return this.http.put<Armazenamento>(`${this.url}/${id}`, dados);
  }

  alterarAtivo(id: number, ativo: boolean): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/ativo`, { ativo });
  }
}
