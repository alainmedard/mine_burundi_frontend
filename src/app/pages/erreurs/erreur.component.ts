// Pages d'erreur 403 / 404 / 500 (le code vient de route.data.code)
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

const MESSAGES: Record<number, { titre: string; texte: string }> = {
  403: { titre: 'Accès refusé', texte: "Vous n'avez pas la permission d'ouvrir cette page. Contactez l'administrateur si vous pensez que c'est une erreur." },
  404: { titre: 'Page introuvable', texte: "La page demandée n'existe pas ou a été déplacée." },
  500: { titre: 'Erreur du serveur', texte: 'Un problème est survenu. Réessayez dans quelques instants.' },
};

@Component({
  selector: 'app-erreur',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white p-6 dark:bg-gray-900">
      <p class="text-[120px] leading-none font-bold text-brand-500/15 sm:text-[180px]">{{ code() }}</p>
      <h1 class="-mt-6 mb-3 text-title-sm font-semibold text-gray-800 sm:text-2xl dark:text-white/90">{{ message().titre }}</h1>
      <p class="mb-8 max-w-md text-center text-gray-500 dark:text-gray-400">{{ message().texte }}</p>
      <a routerLink="/" class="rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white hover:bg-brand-600">Retour au tableau de bord</a>
      <p class="absolute bottom-6 text-xs text-gray-400">© {{ annee }} Office Burundais des Mines</p>
    </div>
  `,
})
export class ErreurComponent {
  private route = inject(ActivatedRoute);
  readonly annee = new Date().getFullYear();
  readonly code = toSignal(this.route.data.pipe(map((d) => (d['code'] as number) ?? 404)), { initialValue: 404 });
  readonly message = computed(() => MESSAGES[this.code()] ?? MESSAGES[404]);
}
