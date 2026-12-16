// ============================================================
// Menu latéral : construit depuis core/navigation/navigation.ts,
// filtré selon les permissions de l'utilisateur connecté.
// ============================================================
import { NgClass } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../core/config/environment';
import { NAVIGATION, NavItem, NavSection, permissionDe } from '../../../core/navigation/navigation';
import { SidebarService } from '../../../core/services/sidebar.service';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgClass, RouterLink, RouterLinkActive, IconeComponent],
  templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {
  readonly sidebar = inject(SidebarService);
  readonly auth = inject(AuthService);
  private router = inject(Router);
  readonly env = environment;

  private isExpanded = toSignal(this.sidebar.isExpanded$, { initialValue: true });
  private isHovered = toSignal(this.sidebar.isHovered$, { initialValue: false });
  private isMobileOpen = toSignal(this.sidebar.isMobileOpen$, { initialValue: false });

  /** Menu large (textes visibles) ? */
  readonly large = computed(() => this.isExpanded() || this.isHovered() || this.isMobileOpen());
  readonly mobileOuvert = this.isMobileOpen;

  /** URL courante, pour savoir quel groupe est actif */
  private url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  /** Groupes ouverts (par id) */
  readonly ouverts = signal<Set<string>>(new Set());

  /** Menu filtré : on retire les pages non autorisées et les groupes vides */
  readonly sections = computed<NavSection[]>(() => {
    this.auth.user(); // recalcul quand l'utilisateur change
    return NAVIGATION.map((s) => ({
      ...s,
      items: s.items
        .map((item) =>
          item.enfants
            ? { ...item, enfants: item.enfants.filter((e) => this.auth.aLaPermission(permissionDe(e.id))) }
            : item,
        )
        .filter((item) => (item.enfants ? item.enfants.length > 0 : this.auth.aLaPermission(permissionDe(item.id)))),
    })).filter((s) => s.items.length > 0);
  });

  groupeActif(item: NavItem): boolean {
    const url = this.url();
    return (item.enfants ?? []).some((e) => url.startsWith('/' + e.route));
  }

  estOuvert(item: NavItem): boolean {
    return this.ouverts().has(item.id) || (this.groupeActif(item) && !this.fermesManuellement.has(item.id));
  }

  private fermesManuellement = new Set<string>();

  basculer(item: NavItem) {
    const ouvert = this.estOuvert(item);
    const s = new Set(this.ouverts());
    if (ouvert) {
      s.delete(item.id);
      this.fermesManuellement.add(item.id);
    } else {
      s.add(item.id);
      this.fermesManuellement.delete(item.id);
    }
    this.ouverts.set(s);
    // Menu réduit : un clic sur un groupe l'élargit
    if (!this.large()) this.sidebar.setExpanded(true);
  }

  survol(actif: boolean) {
    if (!this.isExpanded()) this.sidebar.setHovered(actif);
  }

  fermerMobile() {
    this.sidebar.setMobileOpen(false);
  }
}
