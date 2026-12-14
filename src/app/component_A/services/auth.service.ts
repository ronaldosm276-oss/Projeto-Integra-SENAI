import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UsuarioAutenticado } from '../models/usuario-autenticado.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly usuario = signal<UsuarioAutenticado | null>(null);

  //######################### COMENTÁRIO DE GUILHERME: #########################
  // Utiliza a URL base definida no environment e adiciona
  // a rota /auth, responsável pela autenticação dos usuários.
  private url = `${environment.apiUrl}/auth`;

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  login(email: string, senha: string): Observable<UsuarioAutenticado> {
    return this.http
      .post<UsuarioAutenticado>(`${this.url}/login`, { email, senha })
      .pipe(tap((usuario) => this.usuario.set(usuario)));
  }

  recuperarSessao(): Observable<UsuarioAutenticado> {
    return this.http.get<UsuarioAutenticado>(`${this.url}/me`).pipe(
      tap((usuario) => this.usuario.set(usuario)),
      catchError((erro) => {
        this.usuario.set(null);
        return throwError(() => erro);
      }),
    );
  }

  sair(): Observable<void> {
    return this.http.post<void>(`${this.url}/logout`, {}).pipe(
      tap(() => {
        this.usuario.set(null);
        void this.router.navigate(['/login']);
      }),
    );
  }

  paginaInicial(cargo: string): string {
    if (cargo === 'ADMINISTRADOR') return '/admin/painel';
    if (cargo === 'GESTOR') return '/gestor/painel';
    if (cargo === 'OPERADOR') return '/gestao-residuos/residuos';
    return '/login';
  }
}
