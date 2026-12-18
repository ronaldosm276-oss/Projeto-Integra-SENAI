import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Usuario,
  UsuarioCadastro,
  UsuarioAtualizacao,
  UsuarioPermissao,
  UsuarioStatus,
} from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/usuarios`;

  // ==========================================
  // LISTAR FUNCIONÁRIOS DA EMPRESA
  // ==========================================

  listarUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  // ==========================================
  // BUSCAR FUNCIONÁRIO POR ID
  // ==========================================

  buscarUsuario(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  // ==========================================
  // CADASTRAR FUNCIONÁRIO
  // ==========================================

  cadastrarUsuario(usuario: UsuarioCadastro): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, usuario);
  }

  // ==========================================
  // ATUALIZAR FUNCIONÁRIO
  // ==========================================

  atualizarUsuario(id: number, usuario: UsuarioAtualizacao): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUrl}/${id}`, usuario);
  }

  // ==========================================
  // ALTERAR PERMISSÃO DE ANÚNCIOS
  // ==========================================

  alterarPermissao(id: number, podeAnunciar: boolean): Observable<Usuario> {
    const dados: UsuarioPermissao = {
      podeAnunciar,
    };

    return this.http.patch<Usuario>(`${this.apiUrl}/${id}/permissao`, dados);
  }

  // ==========================================
  // ATIVAR OU DESATIVAR FUNCIONÁRIO
  // ==========================================

  alterarStatus(id: number, ativo: boolean): Observable<Usuario> {
    const dados: UsuarioStatus = {
      ativo,
    };

    return this.http.patch<Usuario>(`${this.apiUrl}/${id}/status`, dados);
  }
}
