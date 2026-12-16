// ============================================================
// auth.interceptor.ts : ajoute le jeton à chaque appel de l'API
// et déconnecte l'utilisateur si sa session a expiré (401).
// ============================================================
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../config/environment';
import { ToastService } from '../services/toast.service';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);

  const versApi = req.url.startsWith(environment.apiUrl);
  const token = auth.token;
  // En mode démo, le backend n'attend pas encore de jeton
  const requete =
    versApi && token && environment.authMode === 'api'
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(requete).pipe(
    catchError((e: HttpErrorResponse) => {
      if (versApi && e.status === 401 && environment.authMode === 'api') {
        toast.avertissement('Votre session a expiré. Veuillez vous reconnecter.');
        auth.deconnexion();
      } else if (versApi && e.status === 403) {
        toast.erreur("Vous n'avez pas la permission d'effectuer cette action.");
      }
      return throwError(() => e);
    }),
  );
};
