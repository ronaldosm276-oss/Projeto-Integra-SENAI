import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { DebugSessionService } from './debug-session.service';
import type { DemoRole } from './demo-data.service';

export const debugSessionGuard: CanActivateFn = (route) => {
  const auth = inject(DebugSessionService);
  const router = inject(Router);
  const session = auth.session();

  if (!session) return router.parseUrl('/login');

  const allowedRoles = route.data['roles'] as DemoRole[] | undefined;
  if (allowedRoles && !allowedRoles.includes(session.cargo)) {
    return router.parseUrl(session.cargo === 'OPERADOR' ? '/gestao-residuos/residuos' : '/gestor/painel');
  }

  return true;
};
