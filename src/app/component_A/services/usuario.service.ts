import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DebugSessionService } from '../../shared/debug-session.service';
import { DemoDataService } from '../../shared/demo-data.service';
import type { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly data = inject(DemoDataService);
  private readonly session = inject(DebugSessionService);

  /** Administrador ve todos; gestor ve apenas os usuarios da propria empresa. */
  listarUsuarios(): Observable<Usuario[]> {
    return of(this.visiveis());
  }

  buscarUsuario(id: number): Observable<Usuario> {
    const usuario = this.visiveis().find((item) => item.idUsuario === id);
    return usuario ? of(usuario) : throwError(() => new Error('Usuário não encontrado.'));
  }

  cpfJaCadastrado(cpf: string, ignorarId: number | null = null): boolean {
    const alvo = cpf.replace(/\D/g, '');
    return this.data.collection('users').some((item) => item.idUsuario !== ignorarId && item.cpf.replace(/\D/g, '') === alvo);
  }

  emailJaCadastrado(email: string, ignorarId: number | null = null): boolean {
    const alvo = email.trim().toLowerCase();
    return this.data.collection('users').some((item) => item.idUsuario !== ignorarId && item.email.trim().toLowerCase() === alvo);
  }

  private visiveis(): Usuario[] {
    const sessao = this.session.session();
    if (!sessao) return [];
    const users = this.data.collection('users');
    if (sessao.cargo === 'ADMINISTRADOR') return users;
    return users.filter((item) => item.idEmpresa === sessao.companyId);
  }
}