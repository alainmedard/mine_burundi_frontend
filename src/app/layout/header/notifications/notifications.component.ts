// Cloche des notifications (backend : /api/notifications)
import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationApp, NotificationService } from '../../../core/services/notification.service';
import { ClickOutsideDirective } from '../../../shared/directive/click-outside.directive';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [DatePipe, IconeComponent, ClickOutsideDirective],
  template: `
    <div class="relative" clickOutside [clickOutsideActive]="ouvert()" (clickOutside)="ouvert.set(false)">
      <button type="button" (click)="ouvert.set(!ouvert())" aria-label="Notifications" [attr.aria-expanded]="ouvert()"
              class="relative flex size-11 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white">
        <app-icone nom="cloche" class="size-5" />
        @if (notif.nonLues() > 0) {
          <span class="absolute -top-0.5 -end-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-semibold text-white">
            {{ notif.nonLues() > 9 ? '9+' : notif.nonLues() }}
          </span>
        }
      </button>

      @if (ouvert()) {
        <div class="absolute end-0 mt-3 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-gray-200 bg-white shadow-theme-lg dark:border-gray-800 dark:bg-gray-900">
          <div class="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <h3 class="font-semibold text-gray-800 dark:text-white/90">Notifications</h3>
            @if (notif.nonLues() > 0) {
              <button type="button" (click)="notif.toutMarquerLu()" class="text-xs font-medium text-brand-500 hover:text-brand-600">Tout marquer comme lu</button>
            }
          </div>
          <ul class="custom-scrollbar max-h-96 overflow-y-auto">
            @for (n of notif.liste(); track n.id) {
              <li>
                <button type="button" (click)="ouvrir(n)" class="flex w-full gap-3 border-b border-gray-100 px-4 py-3 text-start hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.03]">
                  <span class="mt-1.5 size-2 shrink-0 rounded-full" [class]="n.isRead ? 'bg-transparent' : 'bg-brand-500'"></span>
                  <span class="min-w-0">
                    <span class="block text-sm font-medium text-gray-800 dark:text-white/90">{{ n.title }}</span>
                    <span class="block text-sm text-gray-500 dark:text-gray-400">{{ n.message }}</span>
                    <span class="mt-1 block text-xs text-gray-400">{{ n.createdAt | date: 'dd/MM/yyyy HH:mm' }}</span>
                  </span>
                </button>
              </li>
            } @empty {
              <li class="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                <app-icone nom="cloche" class="size-8 text-gray-300 dark:text-gray-600" />
                Aucune notification pour le moment.
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
})
export class NotificationsComponent {
  readonly notif = inject(NotificationService);
  private auth = inject(AuthService);
  private router = inject(Router);
  readonly ouvert = signal(false);

  constructor() {
    effect(() => {
      const u = this.auth.user();
      if (u) this.notif.charger(u.id);
    });
  }

  ouvrir(n: NotificationApp) {
    this.notif.marquerLue(n);
    if (n.actionUrl) {
      this.ouvert.set(false);
      this.router.navigateByUrl(n.actionUrl);
    }
  }
}
