import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService {

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /usuarios, responsável pelo gerenciamento dos usuários.
  // Exemplo: /api/usuarios
  private url = `${environment.apiUrl}/usuarios`;

  constructor(private http: HttpClient) {}
  listarUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.url);
  }
  buscarUsuario(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.url}/${id}`);
  }
  cadastrarUsuario(usuario: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.url, usuario);
  }
  atualizarUsuario(usuario: Usuario): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.url}/${usuario.idUsuario}`, usuario);
  }
  alterarStatus(id: number, ativo: boolean): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.url}/${id}/status`, { ativo });
  }
}
