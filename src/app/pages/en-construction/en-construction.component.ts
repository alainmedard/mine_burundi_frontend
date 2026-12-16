// ============================================================
// Page affichée pour un module du menu pas encore développé.
// Les textes viennent de core/navigation/navigation.ts (route.data.nav).
// ============================================================
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { PageNav } from '../../core/navigation/navigation';
import { PageHeaderComponent } from '../../shared/components/common/page-header/page-header.component';
import { IconeComponent } from '../../shared/components/ui/icone/icone.component';

@Component({
  selector: 'app-en-construction',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, IconeComponent],
  template: `
    @if (page(); as p) {
      <app-page-header [titre]="p.titre" [chemin]="chemin()" [sousTitre]="p.description ?? ''" />

      <div class="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-white/[0.03]">
        <div class="mb-5 flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
          <app-icone [nom]="p.icone ?? 'outils'" class="size-8" />
        </div>
        <h2 class="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">Module en cours de développement</h2>
        <p class="max-w-md text-sm text-gray-500 dark:text-gray-400">
          La page « {{ p.titre }} » sera disponible prochainement.
        </p>

        @if (p.prevu?.length) {
          <ul class="mt-6 space-y-2 text-start text-sm text-gray-600 dark:text-gray-300">
            @for (f of p.prevu; track f) {
              <li class="flex items-center gap-2">
                <app-icone nom="coche" class="size-4 text-success-500" /> {{ f }}
              </li>
            }
          </ul>
        }

        <a routerLink="/" class="mt-8 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">
          Retour au tableau de bord
        </a>
      </div>
    }
  `,
})
export class EnConstructionComponent {
  private route = inject(ActivatedRoute);
  readonly page = toSignal(this.route.data.pipe(map((d) => d['nav'] as PageNav | undefined)));
  readonly chemin = computed(() => {
    const p = this.page();
    if (!p) return [];
    return p.parent ? [p.section, p.parent.titre] : [p.section];
  });
}
