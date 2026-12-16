// ============================================================
// confirm.service.ts : fenêtre « Êtes-vous sûr ? ».
// Exemple :
//   if (await this.confirm.demander({ titre: 'Supprimer ?', message: '...' })) { ... }
// ============================================================
import { Injectable, signal } from '@angular/core';

export interface DemandeConfirmation {
  titre: string;
  message: string;
  boutonConfirmer?: string;
  boutonAnnuler?: string;
  /** 'danger' = bouton rouge (suppression...) */
  ton?: 'danger' | 'normal';
}

interface ConfirmationEnCours extends DemandeConfirmation {
  repondre: (oui: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly enCours = signal<ConfirmationEnCours | null>(null);

  demander(demande: DemandeConfirmation): Promise<boolean> {
    // Une seule fenêtre à la fois : l'ancienne est annulée
    this.enCours()?.repondre(false);
    return new Promise<boolean>((resolve) => {
      this.enCours.set({
        ...demande,
        repondre: (oui) => {
          this.enCours.set(null);
          resolve(oui);
        },
      });
    });
  }
}
