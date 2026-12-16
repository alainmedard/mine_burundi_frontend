// ============================================================
// En-tête : bouton du menu, recherche, plein écran, thème,
// paramètres, notifications et menu utilisateur.
// ============================================================
import { Component, HostListener, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { RechercheService } from '../../../core/services/recherche.service';
import { SettingsService } from '../../../core/services/settings.service';
import { SidebarService } from '../../../core/services/sidebar.service';
import { ThemeService } from '../../../core/services/theme.service';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';
import { MenuUtilisateurComponent } from '../../header/menu-utilisateur/menu-utilisateur.component';
import { NotificationsComponent } from '../../header/notifications/notifications.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, IconeComponent, NotificationsComponent, MenuUtilisateurComponent],
  templateUrl: './app-header.component.html',
})
export class AppHeaderComponent {
  private sidebar = inject(SidebarService);
  readonly recherche = inject(RechercheService);
  readonly settings = inject(SettingsService);
  readonly theme = inject(ThemeService);
  readonly sombre = toSignal(this.theme.isDarkMode$, { initialValue: false });
  readonly mobileOuvert = toSignal(this.sidebar.isMobileOpen$, { initialValue: false });
  readonly pleinEcran = signal(false);
  readonly estMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  basculerMenu() {
    if (window.innerWidth >= 1280) {
      const reduit = !this.settings.menuReduit();
      this.settings.setMenuReduit(reduit);
    } else {
      this.sidebar.toggleMobileOpen();
    }
  }

  basculerPleinEcran() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.documentElement.requestFullscreen?.();
    }
  }

  @HostListener('document:fullscreenchange')
  majPleinEcran() {
    this.pleinEcran.set(!!document.fullscreenElement);
  }
}
