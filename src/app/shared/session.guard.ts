
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { DebugSessionService } from './debug-session.service';

export const debugSessionGuard: CanActivateFn = (route) => {

  const auth = inject(DebugSessionService);
  const router = inject(Router);

  const usuario = auth.session();

  // Se não estiver logado, encaminha para o login.
  if (!usuario) {
    return router.parseUrl('/login');
  }

  const cargosPermitidos = route.data['roles'];

  // Se não tiver o cargo necessário,
  // retorna para a página inicial do perfil.
  if (cargosPermitidos && !cargosPermitidos.includes(usuario.cargo)) {

    return router.parseUrl(
      auth.paginaInicial(usuario.cargo)
    );

  }

  return true;

};
