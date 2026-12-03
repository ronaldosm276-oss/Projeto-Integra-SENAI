import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { DebugSessionService } from '../../shared/debug-session.service';
import { DemoDataService, type DemoUser } from '../../shared/demo-data.service';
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

  cadastrarUsuario(usuario: Usuario): Observable<Usuario> {
    const sessao = this.session.session();
    if (!sessao || !usuario.idEmpresa || (sessao.cargo !== 'ADMINISTRADOR' && usuario.idEmpresa !== sessao.companyId)) {
      return throwError(() => new Error('Sem permissão para cadastrar usuário nesta empresa.'));
    }
    if (this.cpfJaCadastrado(usuario.cpf) || this.emailJaCadastrado(usuario.email)) {
      return throwError(() => new Error('CPF ou e-mail já cadastrado.'));
    }
    const empresas = this.data.collection('companies');
    if (!empresas.some((empresa) => empresa.idEmpresa === usuario.idEmpresa && empresa.ativo)) {
      return throwError(() => new Error('Selecione uma empresa ativa.'));
    }
    const { senha: _senha, ...dados } = usuario;
    const criado: DemoUser = {
      ...dados,
      idUsuario: this.data.nextId('users'),
      idEmpresa: usuario.idEmpresa,
      cargo: usuario.cargo.toUpperCase() as DemoUser['cargo'],
      ativo: true,
      dataCadastro: usuario.dataCadastro || new Date().toISOString(),
    } as DemoUser;
    this.data.save('users', [...this.data.collection('users'), criado]);
    return of(criado);
  }

  atualizarUsuario(usuario: Usuario): Observable<Usuario> {
    const sessao = this.session.session();
    const existente = this.data.collection('users').find((item) => item.idUsuario === usuario.idUsuario);
    if (!sessao || !existente) return throwError(() => new Error('Usuário não encontrado ou sem permissão.'));
    const empresaId = sessao.cargo === 'ADMINISTRADOR' ? usuario.idEmpresa : existente.idEmpresa;
    if (!empresaId || (sessao.cargo !== 'ADMINISTRADOR' && existente.idEmpresa !== sessao.companyId)) {
      return throwError(() => new Error('Sem permissão para alterar este usuário.'));
    }
    if (this.cpfJaCadastrado(usuario.cpf, usuario.idUsuario) || this.emailJaCadastrado(usuario.email, usuario.idUsuario)) {
      return throwError(() => new Error('CPF ou e-mail já cadastrado.'));
    }
    const atualizado: DemoUser = {
      ...existente,
      nome: usuario.nome,
      cpf: usuario.cpf,
      email: usuario.email,
      telefone: usuario.telefone,
      cargo: usuario.cargo.toUpperCase() as DemoUser['cargo'],
      idEmpresa: empresaId,
      ativo: usuario.ativo,
      dataCadastro: usuario.dataCadastro ?? existente.dataCadastro,
    };
    this.data.save('users', this.data.collection('users').map((item) => item.idUsuario === usuario.idUsuario ? atualizado : item));
    return of(atualizado);
  }

  alterarStatus(idUsuario: number): Observable<Usuario> {
    const sessao = this.session.session();
    const existente = this.data.collection('users').find((item) => item.idUsuario === idUsuario);
    if (!sessao || !existente) return throwError(() => new Error('Usuário não encontrado ou sem permissão.'));
    const atualizado = { ...existente, ativo: !existente.ativo };
    this.data.save('users', this.data.collection('users').map((item) => item.idUsuario === idUsuario ? atualizado : item));
    return of(atualizado);
  }

  private visiveis(): Usuario[] {
    const sessao = this.session.session();
    if (!sessao) return [];
    const users = this.data.collection('users');
    if (sessao.cargo === 'ADMINISTRADOR') return users;
    return users.filter((item) => item.idEmpresa === sessao.companyId);
  }
}
