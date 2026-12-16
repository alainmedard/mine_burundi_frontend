// Affiche les toasts de ToastService (placé une seule fois dans app.component.html)
import { Component, inject } from '@angular/core';
import { ToastService, TypeToast } from '../../../../core/services/toast.service';
import { NomIcone } from '../../../../core/navigation/icones';
import { IconeComponent } from '../icone/icone.component';

const STYLE: Record<TypeToast, { icone: NomIcone; couleur: string }> = {
  succes: { icone: 'succes', couleur: 'text-success-500' },
  erreur: { icone: 'erreur', couleur: 'text-error-500' },
  avertissement: { icone: 'alerte', couleur: 'text-warning-500' },
  info: { icone: 'info', couleur: 'text-blue-light-500' },
};

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [IconeComponent],
  template: `
    <div class="pointer-events-none fixed bottom-4 end-4 z-[100000] flex w-full max-w-sm flex-col gap-3 px-4 sm:px-0" aria-live="polite">
      @for (t of toastService.toasts(); track t.id) {
        <div class="toast-entree pointer-events-auto flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900" role="status">
          <app-icone [nom]="style[t.type].icone" [class]="'size-6 ' + style[t.type].couleur" />
          <div class="min-w-0 flex-1">
            @if (t.titre) {
              <p class="text-sm font-semibold text-gray-800 dark:text-white/90">{{ t.titre }}</p>
            }
            <p class="text-sm text-gray-600 dark:text-gray-300">{{ t.message }}</p>
          </div>
          <button type="button" (click)="toastService.fermer(t.id)" aria-label="Fermer" class="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/5 dark:hover:text-gray-200">
            <app-icone nom="fermer" class="size-4" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
  readonly style = STYLE;
}
