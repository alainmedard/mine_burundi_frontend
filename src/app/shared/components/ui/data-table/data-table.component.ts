// ============================================================
// data-table.component.ts : tableau réutilisable.
// Recherche, tri, pagination, export CSV, état vide et chargement.
//
// Utilisation :
//   <app-data-table [donnees]="stocks" [colonnes]="colonnes" [chargement]="chargement"
//                   nomExport="stocks-non-traites">
//     <button outils ...>+ Ajouter</button>                       <!-- barre d'outils -->
//     <ng-template appCellule="status" let-ligne>...</ng-template> <!-- cellule personnalisée -->
//     <ng-template appActions let-ligne>...</ng-template>          <!-- boutons de la ligne -->
//   </app-data-table>
// ============================================================
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  contentChildren,
  Directive,
  effect,
  inject,
  input,
  signal,
  TemplateRef,
  untracked,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconeComponent } from '../icone/icone.component';

export interface Colonne<T> {
  /** Nom du champ (ou identifiant libre si « valeur » est fourni) */
  cle: string;
  titre: string;
  /** Calcule la valeur (affichage, tri, recherche, export). Par défaut : ligne[cle] */
  valeur?: (ligne: T) => unknown;
  type?: 'texte' | 'nombre' | 'date';
  triable?: boolean; // true par défaut
  alignement?: 'debut' | 'fin' | 'centre';
  /** Exclure de l'export CSV */
  sansExport?: boolean;
}

/** <ng-template appCellule="cle" let-ligne> : contenu personnalisé d'une colonne */
@Directive({ selector: 'ng-template[appCellule]', standalone: true })
export class CelluleDirective {
  readonly cle = input.required<string>({ alias: 'appCellule' });
  readonly template = inject(TemplateRef<{ $implicit: unknown }>);
}

/** <ng-template appActions let-ligne> : boutons en fin de ligne */
@Directive({ selector: 'ng-template[appActions]', standalone: true })
export class ActionsDirective {
  readonly template = inject(TemplateRef<{ $implicit: unknown }>);
}

/** Retire les accents et met en minuscules, pour une recherche tolérante */
const normaliser = (v: unknown) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [FormsModule, NgTemplateOutlet, IconeComponent],
  templateUrl: './data-table.component.html',
})
export class DataTableComponent<T extends object> {
  readonly donnees = input<T[]>([]);
  readonly colonnes = input.required<Colonne<T>[]>();
  readonly chargement = input(false);
  readonly nomExport = input('export');
  readonly placeholderRecherche = input('Rechercher...');
  readonly texteVide = input('Aucune donnée à afficher.');
  readonly taillesPage = input([10, 25, 50, 100]);
  /** Identifiant unique d'une ligne (pour @for track) */
  readonly identifiant = input<(ligne: T) => unknown>((l) => (l as { id?: unknown }).id ?? l);

  private cellules = contentChildren(CelluleDirective);
  readonly actions = contentChild(ActionsDirective);

  readonly recherche = signal('');
  readonly tri = signal<{ cle: string; sens: 'asc' | 'desc' } | null>(null);
  readonly page = signal(1);
  readonly taille = signal(10);

  constructor() {
    // Nouvelle recherche -> retour à la page 1
    effect(() => {
      this.recherche();
      untracked(() => this.page.set(1));
    });
    // Données rechargées : on garde la page, sans dépasser la dernière
    effect(() => {
      const n = this.nbPages();
      untracked(() => {
        if (this.page() > n) this.page.set(n);
      });
    });
  }

  readonly templatesCellules = computed(() => {
    const map = new Map<string, TemplateRef<{ $implicit: unknown }>>();
    for (const c of this.cellules()) map.set(c.cle(), c.template);
    return map;
  });

  readonly filtrees = computed(() => {
    const q = normaliser(this.recherche().trim());
    const lignes = this.donnees() ?? [];
    if (!q) return lignes;
    const cols = this.colonnes();
    return lignes.filter((l) => cols.some((c) => normaliser(this.formater(l, c)).includes(q)));
  });

  readonly triees = computed(() => {
    const t = this.tri();
    const lignes = this.filtrees();
    if (!t) return lignes;
    const col = this.colonnes().find((c) => c.cle === t.cle);
    if (!col) return lignes;
    const facteur = t.sens === 'asc' ? 1 : -1;
    return [...lignes].sort((a, b) => facteur * this.comparer(this.brut(a, col), this.brut(b, col)));
  });

  readonly nbPages = computed(() => Math.max(1, Math.ceil(this.triees().length / this.taille())));

  readonly lignesPage = computed(() => {
    const debut = (this.page() - 1) * this.taille();
    return this.triees().slice(debut, debut + this.taille());
  });

  readonly resume = computed(() => {
    const total = this.triees().length;
    if (total === 0) return '0 résultat';
    const debut = (this.page() - 1) * this.taille() + 1;
    const fin = Math.min(debut + this.taille() - 1, total);
    return `${debut}–${fin} sur ${total}`;
  });

  /** Numéros de pages à afficher, avec « … » */
  readonly pagesVisibles = computed<(number | '…')[]>(() => {
    const n = this.nbPages();
    const p = this.page();
    if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
    const pages: (number | '…')[] = [1];
    const debut = Math.max(2, p - 1);
    const fin = Math.min(n - 1, p + 1);
    if (debut > 2) pages.push('…');
    for (let i = debut; i <= fin; i++) pages.push(i);
    if (fin < n - 1) pages.push('…');
    pages.push(n);
    return pages;
  });

  readonly squelette = [1, 2, 3, 4, 5];

  // --- Actions ---
  trier(col: Colonne<T>) {
    if (col.triable === false) return;
    const t = this.tri();
    if (!t || t.cle !== col.cle) this.tri.set({ cle: col.cle, sens: 'asc' });
    else if (t.sens === 'asc') this.tri.set({ cle: col.cle, sens: 'desc' });
    else this.tri.set(null);
  }

  allerA(p: number | '…') {
    if (p === '…') return;
    this.page.set(Math.min(Math.max(1, p), this.nbPages()));
  }

  changerTaille(t: number) {
    this.taille.set(Number(t));
    this.page.set(1);
  }

  /** Export CSV (séparateur « ; » pour Excel en français) */
  exporter() {
    const cols = this.colonnes().filter((c) => !c.sansExport);
    const echapper = (v: string) => (/[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lignes = [
      cols.map((c) => echapper(c.titre)).join(';'),
      ...this.triees().map((l) => cols.map((c) => echapper(this.formater(l, c))).join(';')),
    ];
    const blob = new Blob(['﻿' + lignes.join('\n')], { type: 'text/csv;charset=utf-8' });
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(blob);
    lien.download = `${this.nomExport()}-${new Date().toISOString().slice(0, 10)}.csv`;
    lien.click();
    URL.revokeObjectURL(lien.href);
  }

  // --- Aides ---
  brut(ligne: T, col: Colonne<T>): unknown {
    return col.valeur ? col.valeur(ligne) : (ligne as Record<string, unknown>)[col.cle];
  }

  formater(ligne: T, col: Colonne<T>): string {
    const v = this.brut(ligne, col);
    if (v === null || v === undefined || v === '') return '';
    if (col.type === 'date') {
      const d = new Date(String(v));
      return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('fr-FR');
    }
    if (col.type === 'nombre' && typeof v === 'number') {
      return v.toLocaleString('fr-FR', { maximumFractionDigits: 3 });
    }
    return String(v);
  }

  classeAlignement(col: Colonne<T>): string {
    const a = col.alignement ?? (col.type === 'nombre' ? 'fin' : 'debut');
    return a === 'fin' ? 'text-end' : a === 'centre' ? 'text-center' : 'text-start';
  }

  private comparer(a: unknown, b: unknown): number {
    if (a === b) return 0;
    if (a === null || a === undefined || a === '') return 1;
    if (b === null || b === undefined || b === '') return -1;
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    return String(a).localeCompare(String(b), 'fr', { numeric: true, sensitivity: 'base' });
  }
}
