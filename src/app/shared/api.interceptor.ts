import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from '../component_A/services/auth.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const apiUrl = environment.apiUrl.replace(/\/+$/, '');

  // Interceptar somente requisições destinadas à API.
  if (!req.url.startsWith(apiUrl + '/')) {
    return next(req);
  }

  const auth = inject(AuthService);

  const urlRequisicao = req.url
    .split('?')[0]
    .replace(/\/+$/, '')
    .toLowerCase();

  const urlLogin = `${apiUrl}/auth/login`.toLowerCase();

  // Não enviar token durante o login.
  if (urlRequisicao === urlLogin) {
    return next(req);
  }

  const token = auth.obterToken();

  // Adicionar JWT automaticamente quando disponível.
  const requisicao = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(requisicao).pipe(
    catchError((erro: HttpErrorResponse) => {

      if (erro.status === 401 && token) {
        auth.encerrarSessaoInvalida(token);
      }

      return throwError(() => erro);
    })
  );
};
