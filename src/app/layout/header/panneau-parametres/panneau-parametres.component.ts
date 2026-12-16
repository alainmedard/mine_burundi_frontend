// ============================================================
// Panneau « Paramètres d'affichage » (inspiré de Fuse) :
// thème, couleur principale, sens de lecture, menu réduit.
// ============================================================
import { Component, HostListener, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NomIcone } from '../../../core/navigation/icones';
import { COULEURS, SettingsService } from '../../../core/services/settings.service';
import { Theme, ThemeService } from '../../../core/services/theme.service';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';

@Component({
  selector: 'app-panneau-parametres',
  standalone: true,
  imports: [IconeComponent],
  template: `
    @if (settings.panneauOuvert()) {
      <div class="fixed inset-0 z-[99998] bg-gray-900/40" (click)="fermer()"></div>
      <aside role="dialog" aria-modal="true" aria-label="Paramètres d'affichage"
             class="panneau-entree fixed inset-y-0 end-0 z-[99999] flex w-full max-w-sm flex-col bg-white shadow-theme-xl dark:bg-gray-900">
        <div class="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
          <h2 class="text-lg font-semibold text-gray-800 dark:text-white/90">Paramètres d'affichage</h2>
          <button type="button" (click)="fermer()" aria-label="Fermer" class="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5">
            <app-icone nom="fermer" class="size-5" />
          </button>
        </div>

        <div class="custom-scrollbar flex-1 space-y-8 overflow-y-auto px-6 py-6">
          <!-- Thème -->
          <section>
            <h3 class="mb-3 text-sm font-medium text-gray-800 dark:text-white/90">Thème</h3>
            <div class="grid grid-cols-3 gap-3">
              @for (t of themes; track t.id) {
                <button type="button" (click)="theme.setTheme(t.id)"
                        class="flex flex-col items-center gap-2 rounded-xl border-2 p-3 text-xs font-medium"
                        [class]="themeActuel() === t.id ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400'">
                  <app-icone [nom]="t.icone" class="size-6" />
                  {{ t.nom }}
                </button>
              }
            </div>
          </section>

          <!-- Couleur principale -->
          <section>
            <h3 class="mb-3 text-sm font-medium text-gray-800 dark:text-white/90">Couleur principale</h3>
            <div class="flex flex-wrap gap-3">
              @for (c of couleurs; track c.id) {
                <button type="button" (click)="settings.setCouleur(c.id)" [attr.aria-label]="c.nom" [title]="c.nom"
                        class="couleur-pastille flex size-10 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-white dark:ring-offset-gray-900"
                        [attr.data-couleur]="c.id"
                        [class.ring-2]="settings.couleur() === c.id"
                        [class.ring-gray-400]="settings.couleur() === c.id">
                  @if (settings.couleur() === c.id) {
                    <app-icone nom="coche" class="size-5" />
                  }
                </button>
              }
            </div>
          </section>

          <!-- Sens de lecture -->
          <section>
            <h3 class="mb-3 text-sm font-medium text-gray-800 dark:text-white/90">Sens de lecture</h3>
            <div class="grid grid-cols-2 gap-3">
              @for (d of directions; track d.id) {
                <button type="button" (click)="settings.setDirection(d.id)"
                        class="rounded-xl border-2 px-3 py-2.5 text-sm font-medium"
                        [class]="settings.direction() === d.id ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400'">
                  {{ d.nom }}
                </button>
              }
            </div>
          </section>

          <!-- Menu -->
          <section>
            <h3 class="mb-3 text-sm font-medium text-gray-800 dark:text-white/90">Menu latéral (grand écran)</h3>
            <div class="grid grid-cols-2 gap-3">
              @for (m of [false, true]; track m) {
                <button type="button" (click)="settings.setMenuReduit(m)"
                        class="rounded-xl border-2 px-3 py-2.5 text-sm font-medium"
                        [class]="settings.menuReduit() === m ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400'">
                  {{ m ? 'Réduit' : 'Déplié' }}
                </button>
              }
            </div>
          </section>
        </div>

        <div class="border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <button type="button" (click)="reinitialiser()" class="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">
            Réinitialiser
          </button>
        </div>
      </aside>
    }
  `,
})
export class PanneauParametresComponent {
  readonly settings = inject(SettingsService);
  readonly theme = inject(ThemeService);
  readonly themeActuel = toSignal(this.theme.theme$, { initialValue: 'light' as Theme });
  readonly couleurs = COULEURS;

  readonly themes: { id: Theme; nom: string; icone: NomIcone }[] = [
    { id: 'light', nom: 'Clair', icone: 'soleil' },
    { id: 'dark', nom: 'Sombre', icone: 'lune' },
    { id: 'auto', nom: 'Système', icone: 'ecran' },
  ];
  readonly directions = [
    { id: 'ltr' as const, nom: 'Gauche → droite' },
    { id: 'rtl' as const, nom: 'Droite → gauche' },
  ];

  fermer() {
    this.settings.panneauOuvert.set(false);
  }

  reinitialiser() {
    this.settings.reinitialiser();
    this.theme.setTheme('light');
  }

  @HostListener('document:keydown.escape')
  echap() {
    this.fermer();
  }
}
