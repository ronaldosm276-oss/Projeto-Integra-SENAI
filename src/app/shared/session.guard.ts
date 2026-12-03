import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../component_A/services/auth.service';
import { UsuarioAutenticado } from '../component_A/models/usuario-autenticado.model';

export const sessionGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const verificar = (usuario: UsuarioAutenticado) => {
    const cargos: string[] | undefined = route.data['roles'];
    return !cargos || cargos.includes(usuario.cargo)
      ? true
      : router.parseUrl(auth.paginaInicial(usuario.cargo));
  };
  const usuario = auth.usuario();
  if (usuario) return verificar(usuario);
  return auth.recuperarSessao().pipe(
    map(verificar),
    catchError(() => of(router.parseUrl('/login'))),
  );
};
