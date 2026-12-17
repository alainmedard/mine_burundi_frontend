// ============================================================
// Tableau de bord : chiffres clés et graphiques calculés à partir
// du backend sngmc (institution-service, via l'api-gateway).
// Les modules sans microservice (sites, stocks...) seront ajoutés
// quand leur service existera.
// ============================================================
import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { AuthService } from '../../core/auth/auth.service';
import { NomIcone } from '../../core/navigation/icones';
import { permissionDe } from '../../core/navigation/navigation';
import { ApiService } from '../../core/services/api.service';
import { SettingsService } from '../../core/services/settings.service';
import { ThemeService } from '../../core/services/theme.service';
import { IconeComponent } from '../../shared/components/ui/icone/icone.component';

interface Institution {
  id: number;
  institutionTypeId: number;
  institutionTypeCode: string;
  code: string;
  name: string;
  active: boolean;
  createdAt: string | null;
}
interface TypeInstitution {
  id: number;
  code: string;
  name: string;
}
interface Agence {
  id: number;
  active: boolean;
}

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

@Component({
  selector: 'app-tableau-de-bord',
  standalone: true,
  imports: [DecimalPipe, RouterLink, NgApexchartsModule, IconeComponent],
  templateUrl: './tableau-de-bord.component.html',
})
export class TableauDeBordComponent {
  readonly auth = inject(AuthService);
  private api = inject(ApiService);
  private theme = inject(ThemeService);
  private settings = inject(SettingsService);
  private sombre = toSignal(this.theme.isDarkMode$, { initialValue: false });

  readonly aujourdhui = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  readonly salutation = new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir';

  readonly chargement = signal(true);
  readonly serveurInjoignable = signal(false);

  private donnees = signal({
    institutions: [] as Institution[],
    types: [] as TypeInstitution[],
    societes: [] as unknown[],
    comptoirs: [] as unknown[],
    agences: [] as Agence[],
  });

  private versionCouleurs = signal(0);

  constructor() {
    void this.charger();

    // Couleurs des graphiques : suivent le thème et la couleur principale
    effect(() => {
      this.sombre();
      this.settings.couleur();
      setTimeout(() => this.versionCouleurs.update((v) => v + 1));
    });
  }

  private async charger() {
    let echecs = 0;
    const sur = <T>(p: Promise<T[]>) => p.catch(() => { echecs++; return [] as T[]; });
    const [institutions, types, societes, comptoirs, agences] = await Promise.all([
      sur(this.api.liste<Institution>('/institutions')),
      sur(this.api.liste<TypeInstitution>('/institution-types')),
      sur(this.api.liste<unknown>('/companies')),
      sur(this.api.liste<unknown>('/trading-houses')),
      sur(this.api.liste<Agence>('/trading-agencies')),
    ]);
    this.donnees.set({ institutions, types, societes, comptoirs, agences });
    this.serveurInjoignable.set(echecs === 5);
    this.chargement.set(false);
  }

  // --- Chiffres clés ---
  readonly kpis = computed<{ titre: string; valeur: number; detail: string; icone: NomIcone; couleur: string; lien: string }[]>(() => {
    const d = this.donnees();
    const actives = d.institutions.filter((i) => i.active).length;
    const agencesActives = d.agences.filter((a) => a.active).length;
    return [
      { titre: 'Institutions', valeur: d.institutions.length, detail: `${actives} active(s)`, icone: 'institution', couleur: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15', lien: '/institutions/liste' },
      { titre: 'Sociétés minières', valeur: d.societes.length, detail: 'enregistrées', icone: 'pioche', couleur: 'bg-success-50 text-success-600 dark:bg-success-500/15', lien: '/institutions/societes' },
      { titre: 'Comptoirs agréés', valeur: d.comptoirs.length, detail: 'enregistrés', icone: 'comptoir', couleur: 'bg-orange-50 text-orange-500 dark:bg-orange-500/15', lien: '/institutions/comptoire' },
      { titre: 'Agences de comptoir', valeur: d.agences.length, detail: `${agencesActives} active(s)`, icone: 'site', couleur: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15', lien: '/comptoirs/agences' },
    ];
  });

  // --- Enregistrements sur 12 mois ---
  private douzeMois = computed(() => {
    const d = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const m = new Date(d.getFullYear(), d.getMonth() - 11 + i, 1);
      return { cle: `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`, nom: `${MOIS[m.getMonth()]} ${String(m.getFullYear()).slice(2)}` };
    });
  });

  readonly graphiqueEvolution = computed<ApexOptions>(() => {
    this.versionCouleurs();
    const mois = this.douzeMois();
    const inst = this.donnees().institutions;
    const compter = (filtre: (i: Institution) => boolean) =>
      mois.map((m) => inst.filter((i) => filtre(i) && (i.createdAt ?? '').startsWith(m.cle)).length);
    const societe = (i: Institution) => /SOCIETE/i.test(i.institutionTypeCode ?? '');
    return {
      ...this.baseGraphique(),
      chart: { type: 'area', height: 310, toolbar: { show: false }, fontFamily: 'Outfit, sans-serif', background: 'transparent' },
      series: [
        { name: 'Toutes les institutions', data: compter(() => true) },
        { name: 'Sociétés minières', data: compter(societe) },
      ],
      colors: [this.couleurCss('--color-brand-500'), this.couleurCss('--color-brand-300')],
      stroke: { curve: 'smooth', width: 2 },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.45, opacityTo: 0 } },
      dataLabels: { enabled: false },
      xaxis: { categories: mois.map((m) => m.nom), axisBorder: { show: false }, axisTicks: { show: false } },
      yaxis: { labels: { formatter: (v: number) => Math.round(v).toLocaleString('fr-FR') } },
      legend: { position: 'top', horizontalAlign: 'left' },
      tooltip: { theme: this.sombre() ? 'dark' : 'light' },
    };
  });

  // --- Répartition par type ---
  readonly graphiqueRepartition = computed<ApexOptions>(() => {
    this.versionCouleurs();
    const d = this.donnees();
    const nomType = (id: number, code: string) => d.types.find((t) => t.id === id)?.name ?? code ?? 'Non précisé';
    const totaux = new Map<string, number>();
    for (const i of d.institutions) {
      const t = nomType(i.institutionTypeId, i.institutionTypeCode);
      totaux.set(t, (totaux.get(t) ?? 0) + 1);
    }
    const entrees = [...totaux.entries()].sort((a, b) => b[1] - a[1]);
    return {
      ...this.baseGraphique(),
      chart: { type: 'donut', height: 310, fontFamily: 'Outfit, sans-serif', background: 'transparent' },
      series: entrees.map((e) => e[1]),
      labels: entrees.map((e) => e[0]),
      colors: ['--color-brand-500', '--color-orange-400', '--color-blue-light-400', '--color-success-500', '--color-warning-400', '--color-gray-400'].map((v) => this.couleurCss(v)),
      legend: { position: 'bottom' },
      dataLabels: { enabled: false },
      stroke: { width: 0 },
      plotOptions: { pie: { donut: { size: '70%', labels: { show: true, total: { show: true, label: 'Total', formatter: (w: { globals: { seriesTotals: number[] } }) => w.globals.seriesTotals.reduce((a, b) => a + b, 0).toLocaleString('fr-FR') } } } } },
    };
  });

  readonly repartitionVide = computed(() => this.donnees().institutions.length === 0);

  // --- Dernières institutions enregistrées ---
  readonly dernieres = computed(() => {
    const d = this.donnees();
    return [...d.institutions]
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
      .slice(0, 6)
      .map((i) => ({ ...i, type: d.types.find((t) => t.id === i.institutionTypeId)?.name ?? i.institutionTypeCode }));
  });

  // --- Accès rapides (selon les permissions) ---
  readonly raccourcis = computed(() => {
    this.auth.user();
    return [
      { titre: 'Sociétés minières', route: '/institutions/societes', id: 'institutions.societes', icone: 'pioche' as NomIcone },
      { titre: 'Comptoirs agréés', route: '/institutions/comptoire', id: 'institutions.comptoirs', icone: 'comptoir' as NomIcone },
      { titre: 'Agences', route: '/comptoirs/agences', id: 'comptoirs.agences', icone: 'site' as NomIcone },
      { titre: 'Demandes de permis', route: '/comptoirs/demandes-permis', id: 'comptoirs.demandes-permis', icone: 'document' as NomIcone },
      { titre: 'Ministères', route: '/institutions/ministere', id: 'institutions.ministere', icone: 'institution' as NomIcone },
      { titre: 'Utilisateurs', route: '/administration/utilisateurs', id: 'administration.utilisateurs', icone: 'utilisateurs' as NomIcone },
    ].filter((r) => this.auth.aLaPermission(permissionDe(r.id)));
  });

  formatDate(d: string | null) {
    if (!d) return '—';
    const date = new Date(d);
    return isNaN(date.getTime()) ? d : date.toLocaleDateString('fr-FR');
  }

  // --- Aides ---
  private baseGraphique(): ApexOptions {
    const texte = this.sombre() ? '#98a2b3' : '#667085';
    return {
      theme: { mode: this.sombre() ? 'dark' : 'light' },
      grid: { borderColor: this.sombre() ? '#1d2939' : '#f2f4f7', strokeDashArray: 4 },
      chart: { foreColor: texte },
    };
  }

  private couleurCss(variable: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || '#0b520b';
  }
}
