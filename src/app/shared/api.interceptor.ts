import { inject } from '@angular/core';

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';

import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from '../component_A/services/auth.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  // Enviar credenciais somente para a API do sistema.

  const apiUrl = environment.apiUrl.replace(/\/+$/, '');

  if (!req.url.startsWith(apiUrl + '/')) {
    return next(req);
  }

  const auth = inject(AuthService);

  // ==========================================
  // REQUISIÇÃO DE LOGIN
  // ==========================================

  const urlRequisicao = req.url.split('?')[0].replace(/\/+$/, '').toLowerCase();

  const urlLogin = `${apiUrl}/auth/login`.toLowerCase();

  // Não enviar token anterior durante o login.
  // Preservar os erros de autenticação do login.

  if (urlRequisicao === urlLogin) {
    return next(
      req.clone({
        withCredentials: true,
      }),
    );
  }

  // ==========================================
  // OBTER TOKEN JWT
  // ==========================================

  const token = auth.obterToken();

  // ==========================================
  // CONFIGURAR REQUISIÇÃO
  // ==========================================

  const requisicao = token
    ? req.clone({
        withCredentials: true,
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req.clone({
        withCredentials: true,
      });

  // ==========================================
  // TRATAMENTO DE ERROS
  // ==========================================

  return next(requisicao).pipe(
    catchError((erro: HttpErrorResponse) => {
      // Encerrar a sessão quando o backend
      // rejeitar um token enviado pela aplicação.

      if (erro.status === 401 && token) {
        auth.encerrarSessaoInvalida(token);
      }

      // Erros 403, 400, 409, 500 e outros
      // continuam sendo tratados pelos componentes.

      return throwError(() => erro);
    }),
  );
};
