// ============================================================
// settings.service.ts : préférences d'affichage (à la Fuse).
// Couleur principale, sens de lecture, menu réduit. Le thème
// clair/sombre reste géré par ThemeService.
// ============================================================
import { Injectable, signal } from '@angular/core';
import { SidebarService } from './sidebar.service';

export type CouleurPrincipale = 'militaire' | 'bleu' | 'emeraude' | 'ambre' | 'violet' | 'sarcelle';
export type Direction = 'ltr' | 'rtl';

export const COULEURS: { id: CouleurPrincipale; nom: string; apercu: string }[] = [
  { id: 'militaire', nom: 'Vert militaire', apercu: '#0b520b' },
  { id: 'bleu', nom: 'Bleu', apercu: '#465fff' },
  { id: 'emeraude', nom: 'Émeraude', apercu: '#10b981' },
  { id: 'ambre', nom: 'Ambre', apercu: '#d97706' },
  { id: 'violet', nom: 'Violet', apercu: '#8b5cf6' },
  { id: 'sarcelle', nom: 'Sarcelle', apercu: '#0d9488' },
];

@Injectable({ providedIn: 'root' })
export class SettingsService {
  readonly couleur = signal<CouleurPrincipale>('militaire');
  readonly direction = signal<Direction>('ltr');
  readonly menuReduit = signal(false);
  /** Panneau des paramètres ouvert ? */
  readonly panneauOuvert = signal(false);

  constructor(private sidebar: SidebarService) {
    this.setCouleur((localStorage.getItem('obm.couleurPrincipale') as CouleurPrincipale) ?? 'militaire');
    this.setDirection(localStorage.getItem('dir') === 'rtl' ? 'rtl' : 'ltr');
    this.setMenuReduit(localStorage.getItem('obm.menuReduit') === '1');
  }

  setCouleur(c: CouleurPrincipale) {
    if (!COULEURS.some((x) => x.id === c)) c = 'militaire';
    this.couleur.set(c);
    localStorage.setItem('obm.couleurPrincipale', c);
    // Les couleurs « brand » sont redéfinies dans styles.css selon data-brand
    if (c === 'militaire') {
      document.documentElement.removeAttribute('data-brand');
    } else {
      document.documentElement.setAttribute('data-brand', c);
    }
  }

  setDirection(d: Direction) {
    this.direction.set(d);
    localStorage.setItem('dir', d);
    document.documentElement.setAttribute('dir', d);
  }

  setMenuReduit(reduit: boolean) {
    this.menuReduit.set(reduit);
    localStorage.setItem('obm.menuReduit', reduit ? '1' : '0');
    this.sidebar.setExpanded(!reduit);
  }

  reinitialiser() {
    this.setCouleur('militaire');
    this.setDirection('ltr');
    this.setMenuReduit(false);
  }
}
