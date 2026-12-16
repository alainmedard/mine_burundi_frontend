// Menu de l'utilisateur connecté (en haut à droite)
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { SettingsService } from '../../../core/services/settings.service';
import { ClickOutsideDirective } from '../../../shared/directive/click-outside.directive';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';

@Component({
  selector: 'app-menu-utilisateur',
  standalone: true,
  imports: [RouterLink, IconeComponent, ClickOutsideDirective],
  template: `
    @if (auth.user(); as u) {
      <div class="relative" clickOutside [clickOutsideActive]="ouvert()" (clickOutside)="ouvert.set(false)">
        <button type="button" (click)="ouvert.set(!ouvert())" [attr.aria-expanded]="ouvert()" aria-label="Menu utilisateur"
                class="flex items-center gap-3 rounded-full text-gray-700 dark:text-gray-400">
          <span class="flex size-11 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-white">{{ auth.initiales() }}</span>
          <span class="hidden text-start lg:block">
            <span class="block text-sm font-medium text-gray-800 dark:text-white/90">{{ u.fullname }}</span>
            <span class="block text-xs text-gray-500 dark:text-gray-400">{{ u.roles.join(', ') }}</span>
          </span>
          <app-icone nom="chevronBas" class="hidden size-4 transition-transform lg:block" [class.rotate-180]="ouvert()" />
        </button>

        @if (ouvert()) {
          <div class="absolute end-0 mt-3 w-[280px] rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900">
            <div class="border-b border-gray-200 px-2 pb-3 dark:border-gray-800">
              <p class="font-medium text-gray-800 dark:text-white/90">{{ u.fullname }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">{{ u.email ?? u.username }}</p>
              <p class="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-white/5 dark:text-gray-300">
                <app-icone nom="institution" class="size-3.5" /> {{ u.institution.nom }}
              </p>
            </div>
            <ul class="flex flex-col gap-1 py-3">
              <li>
                <a routerLink="/profil" (click)="ouvert.set(false)" class="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5">
                  <app-icone nom="utilisateur" class="size-5 text-gray-500" /> Mon profil
                </a>
              </li>
              <li>
                <a routerLink="/profil" [queryParams]="{ onglet: 'securite' }" (click)="ouvert.set(false)" class="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5">
                  <app-icone nom="cadenas" class="size-5 text-gray-500" /> Sécurité et mot de passe
                </a>
              </li>
              <li>
                <button type="button" (click)="parametres()" class="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5">
                  <app-icone nom="reglages" class="size-5 text-gray-500" /> Paramètres d'affichage
                </button>
              </li>
            </ul>
            <button type="button" (click)="deconnexion()" class="flex w-full items-center gap-3 rounded-lg border-t border-gray-200 px-2 pt-3 pb-1 text-sm text-gray-700 hover:text-error-500 dark:border-gray-800 dark:text-gray-300">
              <app-icone nom="deconnexion" class="size-5 rtl:-scale-x-100" /> Se déconnecter
            </button>
          </div>
        }
      </div>
    }
  `,
})
export class MenuUtilisateurComponent {
  readonly auth = inject(AuthService);
  private settings = inject(SettingsService);
  private confirm = inject(ConfirmService);
  readonly ouvert = signal(false);

  parametres() {
    this.ouvert.set(false);
    this.settings.panneauOuvert.set(true);
  }

  async deconnexion() {
    this.ouvert.set(false);
    const ok = await this.confirm.demander({
      titre: 'Se déconnecter ?',
      message: 'Vous devrez saisir à nouveau vos identifiants pour revenir.',
      boutonConfirmer: 'Se déconnecter',
    });
    if (ok) this.auth.deconnexion();
  }
}
