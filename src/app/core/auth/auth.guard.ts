// ============================================================
// auth.guard.ts : protège les routes.
//  - authGuard       : il faut être connecté
//  - invitéGuard     : page de connexion, inutile si déjà connecté
//  - permissionGuard : route.data.permission doit être accordée
// ============================================================
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.estConnecte()
    ? true
    : router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.estConnecte() ? router.createUrlTree(['/']) : true;
};

export const permissionGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const permission = route.data?.['permission'] as string | undefined;
  return auth.aLaPermission(permission) ? true : router.createUrlTree(['/acces-refuse']);
};
