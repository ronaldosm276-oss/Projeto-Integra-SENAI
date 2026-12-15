import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';

import { environment } from '../../environments/environment';
import { AuthService } from '../component_A/services/auth.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {

  // Enviar credenciais somente para a API do sistema.
  const apiUrl = environment.apiUrl.replace(/\/+$/, '');

  if (!req.url.startsWith(apiUrl + '/')) {
    return next(req);
  }

  const auth = inject(AuthService);

  // Não enviar um token anterior durante o login.
  if (req.url.toLowerCase() === `${apiUrl}/auth/login`.toLowerCase()) {
    return next(req.clone({
      withCredentials: true
    }));
  }

  // Obter o token JWT da sessão.
  const token = auth.obterToken();

  // Caso exista um token válido, adicionar ao cabeçalho.
  if (token) {

    const requisicao = req.clone({
      withCredentials: true,
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(requisicao);
  }

  // Requisições públicas, sem autenticação.
  return next(req.clone({
    withCredentials: true
  }));
};