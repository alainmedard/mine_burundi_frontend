// ============================================================
// titre.strategy.ts : titre de l'onglet = « Titre de la page | OBM »
// ============================================================
import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { environment } from '../config/environment';

@Injectable()
export class TitreStrategy extends TitleStrategy {
  private title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const titre = this.buildTitle(snapshot);
    this.title.setTitle(titre ? `${titre} | ${environment.appName}` : environment.appFullName);
  }
}
