// Mise en page de l'application : menu latéral + en-tête + contenu
import { Component, HostListener, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { SidebarService } from '../../../core/services/sidebar.service';
import { PanneauParametresComponent } from '../../header/panneau-parametres/panneau-parametres.component';
import { RechercheGlobaleComponent } from '../../header/recherche-globale/recherche-globale.component';
import { AppHeaderComponent } from '../app-header/app-header.component';
import { AppSidebarComponent } from '../app-sidebar/app-sidebar.component';
import { BackdropComponent } from '../backdrop/backdrop.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, AppHeaderComponent, AppSidebarComponent, BackdropComponent, RechercheGlobaleComponent, PanneauParametresComponent],
  templateUrl: './app-layout.component.html',
})
export class AppLayoutComponent {
  readonly annee = new Date().getFullYear();
  private sidebar = inject(SidebarService);
  private isExpanded = toSignal(this.sidebar.isExpanded$, { initialValue: true });
  /** Marge du contenu = largeur du menu (seulement sur grand écran) */
  readonly marge = computed(() => (this.isExpanded() ? 'xl:ms-[290px]' : 'xl:ms-[90px]'));

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth >= 1280) this.sidebar.setMobileOpen(false);
  }
}
