// ============================================================
// Recherche globale (Ctrl+K ou « / ») : pages du menu et actions rapides.
// ============================================================
import { Component, computed, ElementRef, HostListener, inject, signal, viewChild, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NomIcone } from '../../../core/navigation/icones';
import { pagesNavigation, permissionDe } from '../../../core/navigation/navigation';
import { RechercheService } from '../../../core/services/recherche.service';
import { SettingsService } from '../../../core/services/settings.service';
import { ThemeService } from '../../../core/services/theme.service';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';

interface Resultat {
  groupe: 'Pages' | 'Actions';
  titre: string;
  detail: string;
  icone: NomIcone;
  texte: string; // texte normalisé pour la recherche
  executer: () => void;
}

const normaliser = (v: string) =>
  v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

@Component({
  selector: 'app-recherche-globale',
  standalone: true,
  imports: [FormsModule, IconeComponent],
  templateUrl: './recherche-globale.component.html',
})
export class RechercheGlobaleComponent {
  readonly recherche = inject(RechercheService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private theme = inject(ThemeService);
  private settings = inject(SettingsService);

  private champ = viewChild<ElementRef<HTMLInputElement>>('champ');
  readonly requete = signal('');
  readonly selection = signal(0);

  constructor() {
    // À l'ouverture : vider et placer le curseur dans le champ
    effect(() => {
      if (this.recherche.ouverte()) {
        this.requete.set('');
        this.selection.set(0);
        setTimeout(() => this.champ()?.nativeElement.focus());
      }
    });
  }

  private tous = computed<Resultat[]>(() => {
    this.auth.user();
    const pages: Resultat[] = pagesNavigation()
      .filter((p) => this.auth.aLaPermission(permissionDe(p.id)))
      .map((p) => {
        const detail = p.parent ? `${p.section} › ${p.parent.titre}` : p.section;
        return {
          groupe: 'Pages' as const,
          titre: p.titre,
          detail,
          icone: p.icone ?? 'document',
          texte: normaliser([p.titre, detail, p.description ?? '', ...(p.motsCles ?? [])].join(' ')),
          executer: () => this.router.navigate(['/' + p.route]),
        };
      });

    const actions: Resultat[] = [
      { titre: 'Mon profil', detail: 'Compte', icone: 'utilisateur', executer: () => this.router.navigate(['/profil']) },
      { titre: 'Changer le thème (clair / sombre)', detail: 'Affichage', icone: 'lune', executer: () => this.theme.toggleTheme() },
      { titre: "Paramètres d'affichage", detail: 'Couleur, sens, menu', icone: 'reglages', executer: () => this.settings.panneauOuvert.set(true) },
      { titre: 'Se déconnecter', detail: 'Compte', icone: 'deconnexion', executer: () => this.auth.deconnexion() },
    ].map((a) => ({ ...a, groupe: 'Actions' as const, icone: a.icone as NomIcone, texte: normaliser(a.titre + ' ' + a.detail) }));

    return [...pages, ...actions];
  });

  readonly resultats = computed(() => {
    const mots = normaliser(this.requete().trim()).split(/\s+/).filter(Boolean);
    const liste = mots.length ? this.tous().filter((r) => mots.every((m) => r.texte.includes(m))) : this.tous();
    return liste.slice(0, 30);
  });

  /** Résultats groupés pour l'affichage, avec leur position globale */
  readonly groupes = computed(() => {
    const res = this.resultats();
    return (['Pages', 'Actions'] as const)
      .map((g) => ({ nom: g, items: res.map((r, i) => ({ r, i })).filter((x) => x.r.groupe === g) }))
      .filter((g) => g.items.length > 0);
  });

  changerRequete(v: string) {
    this.requete.set(v);
    this.selection.set(0);
  }

  choisir(r: Resultat | undefined) {
    if (!r) return;
    this.recherche.fermer();
    r.executer();
  }

  clavier(e: KeyboardEvent) {
    const n = this.resultats().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.selection.set(n ? (this.selection() + 1) % n : 0);
      this.defilerVersSelection();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.selection.set(n ? (this.selection() - 1 + n) % n : 0);
      this.defilerVersSelection();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      this.choisir(this.resultats()[this.selection()]);
    } else if (e.key === 'Escape') {
      this.recherche.fermer();
    }
  }

  private defilerVersSelection() {
    setTimeout(() => document.getElementById('resultat-' + this.selection())?.scrollIntoView({ block: 'nearest' }));
  }

  /** Raccourcis globaux : Ctrl+K / Cmd+K, ou « / » hors d'un champ */
  @HostListener('document:keydown', ['$event'])
  raccourci(e: KeyboardEvent) {
    const cible = e.target as HTMLElement;
    const dansChamp = ['INPUT', 'TEXTAREA', 'SELECT'].includes(cible?.tagName) || cible?.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.recherche.ouverte() ? this.recherche.fermer() : this.recherche.ouvrir();
    } else if (e.key === '/' && !dansChamp && !this.recherche.ouverte()) {
      e.preventDefault();
      this.recherche.ouvrir();
    }
  }
}
