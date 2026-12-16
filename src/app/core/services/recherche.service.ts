// Ouvre / ferme la recherche globale (Ctrl+K)
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class RechercheService {
  readonly ouverte = signal(false);
  ouvrir() {
    this.ouverte.set(true);
  }
  fermer() {
    this.ouverte.set(false);
  }
}
