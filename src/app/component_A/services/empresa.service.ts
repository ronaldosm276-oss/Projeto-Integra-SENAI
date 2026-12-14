import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Empresa, NovaEmpresa } from '../models/empresa.model';
import { Gestor } from '../models/gestor.model';
import { SolicitacaoEmpresa } from '../models/solicitacao-empresa.model';

@Injectable({ providedIn: 'root' })
export class EmpresaService {

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /empresas, responsável pelo gerenciamento das empresas.
  // Exemplo: /api/empresas
  private url = `${environment.apiUrl}/empresas`;

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /solicitacoes-empresa, responsável pelas solicitações de cadastro.
  // Exemplo: /api/solicitacoes-empresa
  private solicitacoesUrl = `${environment.apiUrl}/solicitacoes-empresa`;

  constructor(private http: HttpClient) {}
  listarEmpresas(): Observable<Empresa[]> {
    return this.http.get<Empresa[]>(this.url);
  }
  buscarEmpresa(id: number): Observable<Empresa> {
    return this.http.get<Empresa>(`${this.url}/${id}`);
  }
  cadastrarEmpresa(empresa: NovaEmpresa, gestor: Gestor): Observable<Empresa> {
    return this.http.post<Empresa>(this.url, { empresa, gestor });
  }
  atualizarEmpresa(id: number, empresa: Empresa): Observable<Empresa> {
    return this.http.put<Empresa>(`${this.url}/${id}`, empresa);
  }
  solicitarCadastro(empresa: NovaEmpresa, gestor: Gestor): Observable<void> {
    return this.http.post<void>(this.solicitacoesUrl, { empresa, gestor });
  }
  listarSolicitacoes(): Observable<SolicitacaoEmpresa[]> {
    return this.http.get<SolicitacaoEmpresa[]>(this.solicitacoesUrl);
  }
  alterarSolicitacao(id: number, status: 'APROVADA' | 'RECUSADA'): Observable<void> {
    return this.http.patch<void>(`${this.solicitacoesUrl}/${id}/status`, { status });
  }
}
