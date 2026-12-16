// ============================================================
// En-tête de page (style Fuse) : fil d'Ariane + titre + actions.
// <app-page-header titre="Stocks" [chemin]="['Opérations', 'Stocks']">
//   <button actions ...>+ Ajouter</button>
// </app-page-header>
// ============================================================
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconeComponent } from '../../ui/icone/icone.component';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, IconeComponent],
  template: `
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="min-w-0">
        <nav aria-label="Fil d'Ariane" class="mb-1.5 flex flex-wrap items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
          <a routerLink="/" class="hover:text-brand-500">Accueil</a>
          @for (etape of chemin(); track $index) {
            <app-icone nom="chevronDroite" class="size-3.5 rtl:rotate-180" />
            <span>{{ etape }}</span>
          }
        </nav>
        <h1 class="truncate text-title-sm font-semibold text-gray-800 dark:text-white/90">{{ titre() }}</h1>
        @if (sousTitre()) {
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ sousTitre() }}</p>
        }
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <ng-content select="[actions]" />
      </div>
    </div>
  `,
})
export class PageHeaderComponent {
  readonly titre = input.required<string>();
  readonly sousTitre = input<string>('');
  readonly chemin = input<string[]>([]);
}
