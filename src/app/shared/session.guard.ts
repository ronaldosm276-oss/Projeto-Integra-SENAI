import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { AuthService } from '../component_A/services/auth.service';
import { UsuarioAutenticado } from '../component_A/models/usuario-autenticado.model';

export const sessionGuard: CanActivateFn = (route) => {

  const auth = inject(AuthService);
  const router = inject(Router);

  const verificar = (usuario: UsuarioAutenticado | null) => {

    // Verificar se existe uma sessão válida.

    if (!usuario || !auth.estaAutenticado()) {
      return router.parseUrl('/login');
    }

    // Obter os cargos permitidos na rota.

    const cargos: string[] | undefined =
      route.data['roles'];

    // Bloquear usuários com cargos não autorizados.

    if (cargos && !cargos.includes(usuario.cargo)) {
      return router.parseUrl(
        auth.paginaInicial(usuario.cargo)
      );
    }

    // Verificar se a rota exige permissão de anúncios.

    const requerPermissaoAnuncio =
      route.data['requerPermissaoAnuncio'] === true;

    // Bloquear usuários sem permissão para anunciar.

    if (
      requerPermissaoAnuncio &&
      !auth.podeAnunciar()
    ) {
      return router.parseUrl('/marketplace');
    }

    // Permitir acesso após todas as verificações.

    return true;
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