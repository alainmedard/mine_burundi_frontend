// Mot de passe oublié : pour l'instant, l'utilisateur contacte l'administrateur.
// Quand le backend aura un endpoint de réinitialisation, brancher envoyer().
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthPageLayoutComponent } from '../../../layout/shell/auth-page-layout/auth-page-layout.component';

@Component({
  selector: 'app-mot-de-passe-oublie',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthPageLayoutComponent],
  template: `
    <app-auth-page-layout>
      <div class="flex w-full flex-1 flex-col lg:w-1/2">
        <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          <a routerLink="/connexion" class="mb-8 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400">← Retour à la connexion</a>
          <h1 class="mb-2 text-title-sm font-semibold text-gray-800 sm:text-2xl dark:text-white/90">Mot de passe oublié</h1>
          @if (!envoye()) {
            <p class="mb-8 text-sm text-gray-500 dark:text-gray-400">Indiquez votre adresse e-mail. Votre demande sera transmise à l'administrateur.</p>
            <form (ngSubmit)="envoyer()" class="space-y-5">
              <div>
                <label for="email" class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Adresse e-mail</label>
                <input id="email" name="email" type="email" required [(ngModel)]="email" autocomplete="email"
                       class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 focus:outline-hidden dark:border-gray-700 dark:text-white/90" />
              </div>
              <button type="submit" [disabled]="!email.includes('@')" class="h-11 w-full rounded-lg bg-brand-500 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60">Envoyer la demande</button>
            </form>
          } @else {
            <div class="rounded-xl bg-success-50 p-4 text-sm text-success-700 dark:bg-success-500/15 dark:text-success-400">
              Demande enregistrée pour <strong>{{ email }}</strong>. L'administrateur de votre institution vous contactera pour réinitialiser votre mot de passe.
            </div>
          }
        </div>
      </div>
    </app-auth-page-layout>
  `,
})
export class MotDePasseOublieComponent {
  email = '';
  readonly envoye = signal(false);
  envoyer() {
    this.envoye.set(true);
  }
}
