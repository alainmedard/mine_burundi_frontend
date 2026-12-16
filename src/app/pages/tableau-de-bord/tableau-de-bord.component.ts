// ============================================================
// Tableau de bord : chiffres clés, graphiques et dernières
// opérations, calculés à partir des données de l'API.
// ============================================================
import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { NomIcone } from '../../core/navigation/icones';
import { permissionDe } from '../../core/navigation/navigation';
import { SettingsService } from '../../core/services/settings.service';
import { ThemeService } from '../../core/services/theme.service';
import { IconeComponent } from '../../shared/components/ui/icone/icone.component';
import { SiteMinierService } from '../site-miniere/site-miniere.service';
import { SocieteMiniereService } from '../societe-miniere/societe-miniere.service';
import { StockNonTraiteService } from '../stock/stock-non-traite/stock-non-traite.service';
import { StockTraiteService } from '../stock/stock-traite/stock-traite.service';

interface Operation {
  type: 'Traitement' | 'Réception';
  date: string;
  quantiteKg: number;
  detail: string;
  statut: string | null;
}

/** Convertit une quantité en kg selon l'unité saisie */
const enKg = (q: number | null | undefined, unite: string | null | undefined) => {
  const u = (unite ?? 'kg').trim().toLowerCase();
  const v = Number(q) || 0;
  if (u.startsWith('t')) return v * 1000;
  if (u === 'g') return v / 1000;
  return v;
};

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

@Component({
  selector: 'app-tableau-de-bord',
  standalone: true,
  imports: [DecimalPipe, RouterLink, NgApexchartsModule, IconeComponent],
  templateUrl: './tableau-de-bord.component.html',
})
export class TableauDeBordComponent {
  readonly auth = inject(AuthService);
  private theme = inject(ThemeService);
  private settings = inject(SettingsService);
  private sombre = toSignal(this.theme.isDarkMode$, { initialValue: false });

  readonly aujourdhui = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  readonly salutation = new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir';

  readonly chargement = signal(true);
  readonly serveurInjoignable = signal(false);

  private donnees = signal({
    sites: [] as { statutSite: string }[],
    societes: [] as unknown[],
    traites: [] as { quantiteApresTraitement: number; uniteMesure: string; dateTraitement: string; typeMateriauTraite: string | null; status: string | null }[],
    nonTraites: [] as { quantite: number; uniteMesure: string | null; dateReception: string; numeroLot: string | null; status: string | null }[],
  });

  constructor() {
    let echecs = 0;
    const sur = <T>(obs: Observable<T[]>) =>
      obs.pipe(catchError(() => { echecs++; return of([] as T[]); }));

    forkJoin({
      sites: sur(inject(SiteMinierService).getAll()),
      societes: sur(inject(SocieteMiniereService).getAll()),
      traites: sur(inject(StockTraiteService).getAll()),
      nonTraites: sur(inject(StockNonTraiteService).getAll()),
    })
      .subscribe((d) => {
        this.donnees.set(d);
        this.serveurInjoignable.set(echecs === 4);
        this.chargement.set(false);
      });

    // Couleurs des graphiques : suivent le thème et la couleur principale
    effect(() => {
      this.sombre();
      this.settings.couleur();
      setTimeout(() => this.versionCouleurs.update((v) => v + 1));
    });
  }

  private versionCouleurs = signal(0);

  // --- Chiffres clés ---
  readonly kpis = computed<{ titre: string; valeur: number; unite?: string; detail: string; icone: NomIcone; couleur: string; lien: string }[]>(() => {
    const d = this.donnees();
    const actifs = d.sites.filter((s) => (s.statutSite ?? '').toLowerCase().startsWith('actif')).length;
    const kgTraite = d.traites.reduce((t, s) => t + enKg(s.quantiteApresTraitement, s.uniteMesure), 0);
    const kgNonTraite = d.nonTraites.reduce((t, s) => t + enKg(s.quantite, s.uniteMesure), 0);
    return [
      { titre: 'Sites miniers', valeur: d.sites.length, detail: `${actifs} actif(s)`, icone: 'site', couleur: 'bg-brand-50 text-brand-500 dark:bg-brand-500/15', lien: '/sites/enregistrement' },
      { titre: 'Sociétés minières', valeur: d.societes.length, detail: 'enregistrées', icone: 'institution', couleur: 'bg-success-50 text-success-600 dark:bg-success-500/15', lien: '/institutions/societes' },
      { titre: 'Stock traité', valeur: kgTraite, unite: 'kg', detail: `${d.traites.length} traitement(s)`, icone: 'stock', couleur: 'bg-orange-50 text-orange-500 dark:bg-orange-500/15', lien: '/stocks/traites' },
      { titre: 'Stock non traité', valeur: kgNonTraite, unite: 'kg', detail: `${d.nonTraites.length} réception(s)`, icone: 'minerai', couleur: 'bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15', lien: '/stocks/non-traites' },
    ];
  });

  // --- Évolution sur 12 mois ---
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
    const d = this.donnees();
    const parMois = (lignes: { date: string; kg: number }[]) =>
      mois.map((m) => Math.round(lignes.filter((l) => (l.date ?? '').startsWith(m.cle)).reduce((t, l) => t + l.kg, 0)));
    return {
      ...this.baseGraphique(),
      chart: { type: 'area', height: 310, toolbar: { show: false }, fontFamily: 'Outfit, sans-serif', background: 'transparent' },
      series: [
        { name: 'Traité (kg)', data: parMois(d.traites.map((s) => ({ date: s.dateTraitement, kg: enKg(s.quantiteApresTraitement, s.uniteMesure) }))) },
        { name: 'Reçu non traité (kg)', data: parMois(d.nonTraites.map((s) => ({ date: s.dateReception, kg: enKg(s.quantite, s.uniteMesure) }))) },
      ],
      colors: [this.couleurCss('--color-brand-500'), this.couleurCss('--color-blue-light-400')],
      stroke: { curve: 'smooth', width: 2 },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.45, opacityTo: 0 } },
      dataLabels: { enabled: false },
      xaxis: { categories: mois.map((m) => m.nom), axisBorder: { show: false }, axisTicks: { show: false } },
      yaxis: { labels: { formatter: (v: number) => v.toLocaleString('fr-FR') } },
      legend: { position: 'top', horizontalAlign: 'left' },
      tooltip: { theme: this.sombre() ? 'dark' : 'light', y: { formatter: (v: number) => `${v.toLocaleString('fr-FR')} kg` } },
    };
  });

  // --- Répartition par type de matériau ---
  readonly graphiqueRepartition = computed<ApexOptions>(() => {
    this.versionCouleurs();
    const totaux = new Map<string, number>();
    for (const s of this.donnees().traites) {
      const t = s.typeMateriauTraite?.trim() || 'Non précisé';
      totaux.set(t, (totaux.get(t) ?? 0) + enKg(s.quantiteApresTraitement, s.uniteMesure));
    }
    const entrees = [...totaux.entries()].sort((a, b) => b[1] - a[1]);
    return {
      ...this.baseGraphique(),
      chart: { type: 'donut', height: 310, fontFamily: 'Outfit, sans-serif', background: 'transparent' },
      series: entrees.map((e) => Math.round(e[1])),
      labels: entrees.map((e) => e[0]),
      colors: ['--color-brand-500', '--color-blue-light-400', '--color-orange-400', '--color-success-500', '--color-warning-400', '--color-gray-400'].map((v) => this.couleurCss(v)),
      legend: { position: 'bottom' },
      dataLabels: { enabled: false },
      stroke: { width: 0 },
      plotOptions: { pie: { donut: { size: '70%', labels: { show: true, total: { show: true, label: 'Total (kg)', formatter: (w: { globals: { seriesTotals: number[] } }) => w.globals.seriesTotals.reduce((a, b) => a + b, 0).toLocaleString('fr-FR') } } } } },
      tooltip: { y: { formatter: (v: number) => `${v.toLocaleString('fr-FR')} kg` } },
    };
  });

  readonly repartitionVide = computed(() => this.donnees().traites.length === 0);

  // --- Dernières opérations ---
  readonly dernieresOperations = computed<Operation[]>(() => {
    const d = this.donnees();
    const ops: Operation[] = [
      ...d.traites.map((s) => ({ type: 'Traitement' as const, date: s.dateTraitement, quantiteKg: enKg(s.quantiteApresTraitement, s.uniteMesure), detail: s.typeMateriauTraite ?? '—', statut: s.status })),
      ...d.nonTraites.map((s) => ({ type: 'Réception' as const, date: s.dateReception, quantiteKg: enKg(s.quantite, s.uniteMesure), detail: s.numeroLot ? `Lot ${s.numeroLot}` : '—', statut: s.status })),
    ];
    return ops.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).slice(0, 6);
  });

  // --- Accès rapides (selon les permissions) ---
  readonly raccourcis = computed(() => {
    this.auth.user();
    return [
      { titre: 'Enregistrer un site', route: '/sites/enregistrement', id: 'sites.enregistrement', icone: 'site' as NomIcone },
      { titre: 'Réception d’échantillon', route: '/laboratoire/receptions', id: 'laboratoire.receptions', icone: 'laboratoire' as NomIcone },
      { titre: 'Réception de stock', route: '/stocks/non-traites', id: 'stocks.non-traites', icone: 'stock' as NomIcone },
      { titre: 'Certificat d’export', route: '/exports/certificats', id: 'exports.certificats', icone: 'export' as NomIcone },
      { titre: 'Carte du cadastre', route: '/cadastre/carte', id: 'cadastre.carte', icone: 'carte' as NomIcone },
      { titre: 'Utilisateurs', route: '/administration/utilisateurs', id: 'administration.utilisateurs', icone: 'utilisateurs' as NomIcone },
    ].filter((r) => this.auth.aLaPermission(permissionDe(r.id)));
  });

  formatDate(d: string) {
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
    return getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || '#465fff';
  }
}
