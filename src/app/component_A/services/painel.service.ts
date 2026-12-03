import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PainelAdminDados, PainelGestorDados } from '../models/painel.model';
@Injectable({ providedIn: 'root' })
export class PainelService {

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /paineis, responsável pela consulta dos indicadores do sistema.
  // Exemplo: /api/paineis
  private url = `${environment.apiUrl}/paineis`;

  constructor(private http: HttpClient) {}
  admin(): Observable<PainelAdminDados> {
    return this.http.get<PainelAdminDados>(`${this.url}/admin`);
  }
  gestor(): Observable<PainelGestorDados> {
    return this.http.get<PainelGestorDados>(`${this.url}/gestor`);
  }
}
