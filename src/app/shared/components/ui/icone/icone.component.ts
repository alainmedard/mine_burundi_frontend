// <app-icone nom="stock" class="size-5" /> : affiche une icône de core/navigation/icones.ts
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONES, NomIcone } from '../../../../core/navigation/icones';

@Component({
  selector: 'app-icone',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0', '[innerHTML]': 'svg()', 'aria-hidden': 'true' },
  template: '',
})
export class IconeComponent {
  private sanitizer = inject(DomSanitizer);
  readonly nom = input.required<NomIcone>();
  // Les icônes sont des constantes du code (pas de saisie utilisateur) : sûres.
  readonly svg = computed(() => this.sanitizer.bypassSecurityTrustHtml(ICONES[this.nom()] ?? ''));
}
