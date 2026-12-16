// Fenêtre de confirmation pilotée par ConfirmService (placée dans app.component.html)
import { Component, HostListener, inject } from '@angular/core';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { IconeComponent } from '../icone/icone.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [IconeComponent],
  template: `
    @if (confirm.enCours(); as c) {
      <div class="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-[2px]" (click)="c.repondre(false)">
        <div role="alertdialog" aria-modal="true" [attr.aria-label]="c.titre"
             class="w-full max-w-md rounded-2xl bg-white p-6 shadow-theme-xl dark:bg-gray-900" (click)="$event.stopPropagation()">
          <div class="flex items-start gap-4">
            <div class="flex size-11 shrink-0 items-center justify-center rounded-full"
                 [class]="c.ton === 'danger' ? 'bg-error-50 text-error-500 dark:bg-error-500/15' : 'bg-brand-50 text-brand-500 dark:bg-brand-500/15'">
              <app-icone [nom]="c.ton === 'danger' ? 'alerte' : 'info'" class="size-6" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ c.titre }}</h3>
              <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ c.message }}</p>
            </div>
          </div>
          <div class="mt-6 flex justify-end gap-3">
            <button type="button" (click)="c.repondre(false)"
                    class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">
              {{ c.boutonAnnuler ?? 'Annuler' }}
            </button>
            <button type="button" (click)="c.repondre(true)"
                    class="rounded-lg px-4 py-2 text-sm font-medium text-white"
                    [class]="c.ton === 'danger' ? 'bg-error-500 hover:bg-error-600' : 'bg-brand-500 hover:bg-brand-600'">
              {{ c.boutonConfirmer ?? 'Confirmer' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly confirm = inject(ConfirmService);

  @HostListener('document:keydown.escape')
  echap() {
    this.confirm.enCours()?.repondre(false);
  }
}
