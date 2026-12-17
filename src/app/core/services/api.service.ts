// ============================================================
// api.service.ts : appels au backend sngmc (api-gateway / microservices).
// Les réponses Spring sont enveloppées : { success, message, data, timestamp }.
// Ce service renvoie directement « data » sous forme de Promise.
// ============================================================
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { environment } from '../config/environment';

interface ReponseApi<T> {
  success: boolean;
  message: string | null;
  data: T;
}

/** Erreur lisible : message général + erreurs par champ (validation Spring) */
export interface ErreurApi {
  message: string;
  champs: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  /** '/institutions' -> '/api/v1/institutions' */
  url(chemin: string): string {
    return chemin.startsWith('http') ? chemin : `${environment.apiUrl}${chemin}`;
  }

  liste<T>(chemin: string): Promise<T[]> {
    return firstValueFrom(this.http.get<ReponseApi<T[]>>(this.url(chemin)).pipe(map((r) => r?.data ?? [])));
  }

  lire<T>(chemin: string): Promise<T> {
    return firstValueFrom(this.http.get<ReponseApi<T>>(this.url(chemin)).pipe(map((r) => r.data)));
  }

  creer<T>(chemin: string, corps: unknown): Promise<T> {
    return firstValueFrom(this.http.post<ReponseApi<T>>(this.url(chemin), corps).pipe(map((r) => r.data)));
  }

  modifier<T>(chemin: string, corps: unknown): Promise<T> {
    return firstValueFrom(this.http.put<ReponseApi<T>>(this.url(chemin), corps).pipe(map((r) => r.data)));
  }

  supprimer(chemin: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(this.url(chemin)));
  }

  /** Transforme une erreur HTTP (ProblemDetail Spring) en message français */
  static lireErreur(e: unknown): ErreurApi {
    if (!(e instanceof HttpErrorResponse)) {
      return { message: e instanceof Error ? e.message : 'Une erreur est survenue.', champs: {} };
    }
    if (e.status === 0) return { message: 'Impossible de joindre le serveur.', champs: {} };
    const corps = (e.error ?? {}) as { detail?: string; title?: string; errors?: Record<string, string> };
    const champs = corps.errors ?? {};
    if (e.status === 404) return { message: corps.detail ?? 'Élément introuvable.', champs };
    if (e.status === 400 && Object.keys(champs).length) return { message: 'Certains champs sont invalides.', champs };
    return { message: corps.detail ?? corps.title ?? `Erreur ${e.status}.`, champs };
  }
}
