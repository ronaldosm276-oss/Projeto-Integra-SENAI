import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { Empresa } from '../models/empresa.model';
import { Gestor } from '../models/gestor.model';

// Dados enviados na solicitação de cadastro
export interface SolicitacaoCadastro {
  empresa: Empresa;
  gestor: Omit<Gestor, 'cargo'>;
}

// Resposta recebida do backend
export interface SolicitacaoCadastroResposta {
  mensagem: string;
  idEmpresa: number;
  situacao: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl = environment.apiUrl;

  private readonly apiUrl =
    `${this.baseUrl}/Empresa`;

  private readonly apiSolicitacao =
    `${this.baseUrl}/SolicitacaoCadastro`;

  // Listar empresas
  listarEmpresas(): Observable<Empresa[]> {
    return this.http.get<Empresa[]>(this.apiUrl);
  }

  // Buscar empresa pelo ID
  buscarEmpresa(id: number): Observable<Empresa> {
    return this.http.get<Empresa>(
      `${this.apiUrl}/${id}`
    );
  }

  // Cadastrar empresa
  cadastrarEmpresa(empresa: Empresa): Observable<Empresa> {
    return this.http.post<Empresa>(
      this.apiUrl,
      empresa
    );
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

  // Enviar solicitação de cadastro da empresa e do gestor
  cadastrarSolicitacao(
    dados: SolicitacaoCadastro
  ): Observable<SolicitacaoCadastroResposta> {

    return this.http.post<SolicitacaoCadastroResposta>(
      this.apiSolicitacao,
      dados
    );
  }
}