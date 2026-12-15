import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { AuthService } from '../component_A/services/auth.service';
import { UsuarioAutenticado } from '../component_A/models/usuario-autenticado.model';

export const sessionGuard: CanActivateFn = (route) => {

  const auth = inject(AuthService);
  const router = inject(Router);

  const verificar = (usuario: UsuarioAutenticado | null) => {

    // Verificar se existe uma sessão válida
    if (!usuario || !auth.estaAutenticado()) {
      return router.parseUrl('/login');
    }

    // Obter os cargos permitidos na rota
    const cargos: string[] | undefined = route.data['roles'];

    // Permitir acesso quando o cargo for autorizado
    if (!cargos || cargos.includes(usuario.cargo)) {
      return true;
    }

    // Redirecionar para o painel correspondente ao cargo
    return router.parseUrl(
      auth.paginaInicial(usuario.cargo)
    );
  };

  const usuario = auth.usuario();

  if (usuario) {
    return verificar(usuario);
  }

  return auth.recuperarSessao().pipe(
    map(verificar),
    catchError(() => of(router.parseUrl('/login')))
  );
};