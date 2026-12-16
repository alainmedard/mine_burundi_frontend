// ============================================================
// toast.service.ts : petits messages en bas de l'écran.
// Exemple : this.toast.succes('Stock enregistré.');
// ============================================================
import { Injectable, signal } from '@angular/core';

export type TypeToast = 'succes' | 'erreur' | 'avertissement' | 'info';

export interface Toast {
  id: number;
  type: TypeToast;
  titre?: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private compteur = 0;
  readonly toasts = signal<Toast[]>([]);

  succes(message: string, titre?: string) {
    this.afficher('succes', message, titre);
  }
  erreur(message: string, titre?: string) {
    this.afficher('erreur', message, titre, 7000);
  }
  avertissement(message: string, titre?: string) {
    this.afficher('avertissement', message, titre);
  }
  info(message: string, titre?: string) {
    this.afficher('info', message, titre);
  }

  fermer(id: number) {
    this.toasts.update((liste) => liste.filter((t) => t.id !== id));
  }

  private afficher(type: TypeToast, message: string, titre?: string, duree = 4500) {
    const id = ++this.compteur;
    this.toasts.update((liste) => [...liste, { id, type, message, titre }]);
    setTimeout(() => this.fermer(id), duree);
  }
}
