// ============================================================
// auth.service.ts : connexion, déconnexion et permissions.
// ============================================================
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { delay, map, Observable, of, tap } from 'rxjs';
import { environment } from '../config/environment';
import { ReponseConnexion, UtilisateurConnecte } from './auth.models';

const CLE_TOKEN = 'obm.token';
const CLE_USER = 'obm.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private _user = signal<UtilisateurConnecte | null>(this.lireSession());

  /** Utilisateur connecté (null si personne) */
  readonly user = this._user.asReadonly();
  readonly estConnecte = computed(() => this._user() !== null);

  /** Initiales pour l'avatar : « Jean Ndayishimiye » -> « JN » */
  readonly initiales = computed(() => {
    const nom = this._user()?.fullname ?? '';
    return nom
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((m) => m[0]!.toUpperCase())
      .join('');
  });

  get token(): string | null {
    return localStorage.getItem(CLE_TOKEN) ?? sessionStorage.getItem(CLE_TOKEN);
  }

  // --- Connexion ---
  connexion(identifiant: string, motDePasse: string, seSouvenir: boolean): Observable<UtilisateurConnecte> {
    const requete$: Observable<ReponseConnexion> =
      environment.authMode === 'demo'
        ? of(this.reponseDemo(identifiant)).pipe(delay(400))
        : this.http.post<ReponseConnexion>(`${environment.apiUrl}/auth/login`, {
            username: identifiant,
            password: motDePasse,
          });

    return requete$.pipe(
      tap((r) => this.enregistrerSession(r, seSouvenir)),
      map((r) => r.user),
    );
  }

  // --- Déconnexion ---
  deconnexion(redirection = true) {
    for (const stockage of [localStorage, sessionStorage]) {
      stockage.removeItem(CLE_TOKEN);
      stockage.removeItem(CLE_USER);
    }
    this._user.set(null);
    if (redirection) {
      this.router.navigate(['/connexion']);
    }
  }

  /** Met à jour les infos de l'utilisateur (après modification du profil) */
  majUtilisateur(modif: Partial<UtilisateurConnecte>) {
    const actuel = this._user();
    if (!actuel) return;
    const nouveau = { ...actuel, ...modif };
    this._user.set(nouveau);
    const stockage = localStorage.getItem(CLE_USER) ? localStorage : sessionStorage;
    stockage.setItem(CLE_USER, JSON.stringify(nouveau));
  }

  // --- Permissions ---

  /** Vrai si l'utilisateur a la permission (ou toutes, avec '*') */
  aLaPermission(code: string | undefined | null): boolean {
    if (!code) return true;
    const perms = this._user()?.permissions ?? [];
    return perms.includes('*') || perms.includes(code);
  }

  /** Vrai si l'utilisateur a au moins une des permissions */
  aUneDesPermissions(codes: string[]): boolean {
    return codes.length === 0 || codes.some((c) => this.aLaPermission(c));
  }

  // --- Interne ---
  private enregistrerSession(r: ReponseConnexion, seSouvenir: boolean) {
    const stockage = seSouvenir ? localStorage : sessionStorage;
    stockage.setItem(CLE_TOKEN, r.accessToken);
    stockage.setItem(CLE_USER, JSON.stringify(r.user));
    this._user.set(r.user);
  }

  private lireSession(): UtilisateurConnecte | null {
    const brut = localStorage.getItem(CLE_USER) ?? sessionStorage.getItem(CLE_USER);
    if (!brut) return null;
    try {
      return JSON.parse(brut) as UtilisateurConnecte;
    } catch {
      return null;
    }
  }

  private reponseDemo(identifiant: string): ReponseConnexion {
    return {
      accessToken: 'demo-token',
      user: {
        id: 1,
        fullname: 'Administrateur OBM',
        username: identifiant,
        email: 'admin@obm.bi',
        phoneNo: '+257 22 00 00 00',
        cni: null,
        institution: { id: 1, code: 'OBM', nom: 'Office Burundais des Mines', type: 'OBM' },
        roles: ['ADMIN'],
        permissions: ['*'],
      },
    };
  }
}
