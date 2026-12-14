import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

// Envia o cookie da sessão somente para a API do sistema.
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.startsWith(environment.apiUrl + '/')) {
    return next(req.clone({ withCredentials: true }));
  }
  return next(req);
};
