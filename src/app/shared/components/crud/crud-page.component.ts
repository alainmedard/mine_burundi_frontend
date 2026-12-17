// ============================================================
// crud-page.component.ts : page générique « liste + formulaire ».
// Tableau (recherche, tri, export), filtres, ajout, modification,
// activation / désactivation, suppression, listes liées.
//
// Utilisation :  <app-crud-page [config]="config" />
// Les boutons suivent les permissions « <id du menu>.creer / .modifier / .supprimer ».
// ============================================================
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { NomIcone } from '../../../core/navigation/icones';
import { PageHeaderComponent } from '../common/page-header/page-header.component';
import { ActionsDirective, CelluleDirective, Colonne, DataTableComponent } from '../ui/data-table/data-table.component';
import { IconeComponent } from '../ui/icone/icone.component';
import { ChampFormulaire, ConfigCrud, Ligne, SousListe, Valeurs } from './crud.models';

interface Option {
  valeur: unknown;
  libelle: string;
}

const CHAMPS_LOCALISATION = [
  { cle: 'latitude', libelle: 'Latitude', aide: 'Ex. -3.38' },
  { cle: 'longitude', libelle: 'Longitude', aide: 'Ex. 29.36' },
  { cle: 'altitude', libelle: 'Altitude (m)', aide: '' },
  { cle: 'superficie', libelle: 'Superficie', aide: '' },
] as const;

@Component({
  selector: 'app-crud-page',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent, DataTableComponent, CelluleDirective, ActionsDirective, IconeComponent],
  templateUrl: './crud-page.component.html',
})
export class CrudPageComponent {
  readonly config = input.required<ConfigCrud>();
  /** Affichée dans une fenêtre (liste liée) : pas d'en-tête de page */
  readonly integre = input(false);
  /** Préfixe des permissions (par défaut : id de la page du menu) */
  readonly permissionBase = input<string | null>(null);

  private api = inject(ApiService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);

  readonly champsLocalisation = CHAMPS_LOCALISATION;

  // --- Données ---
  readonly lignes = signal<Ligne[]>([]);
  readonly chargement = signal(true);
  readonly options = signal<Record<string, Option[]>>({});
  readonly valeursFiltres = signal<Record<string, string>>({});

  // --- Formulaire ---
  readonly formulaireOuvert = signal(false);
  readonly existant = signal<Ligne | null>(null);
  readonly enregistrement = signal(false);
  readonly erreur = signal('');
  readonly erreursChamps = signal<Record<string, string>>({});
  valeurs: Valeurs = {};

  // --- Liste liée ouverte ---
  readonly sousListe = signal<{ sl: SousListe; parent: Ligne; config: ConfigCrud } | null>(null);

  readonly base = computed(() => this.permissionBase() ?? (this.route.snapshot.data['nav']?.id as string | undefined) ?? null);

  readonly lignesAffichees = computed(() => {
    const cfg = this.config();
    const filtres = this.valeursFiltres();
    return this.lignes().filter((l) => {
      if (cfg.filtreLignes && !cfg.filtreLignes(l)) return false;
      return Object.entries(filtres).every(([cle, v]) => v === '' || String(l[cle]) === v);
    });
  });

  /** Colonnes : une colonne liée à une liste déroulante affiche le libellé, pas l'id */
  readonly colonnes = computed<Colonne<Ligne>[]>(() => {
    const cfg = this.config();
    const opts = this.options();
    return cfg.colonnes.map((col) => {
      const champ = cfg.champs.find((c) => c.cle === col.cle && c.type === 'liste');
      if (!champ || col.valeur) return col;
      return { ...col, valeur: (l: Ligne) => this.libelleOption(opts[champ.cle], l[col.cle]) };
    });
  });

  readonly champActif = computed(() => this.config().champActif ?? '__aucun__');

  constructor() {
    effect(() => {
      const cfg = this.config();
      untracked(() => {
        this.valeursFiltres.set({});
        void this.chargerOptions(cfg);
        void this.charger();
      });
    });
  }

  // ==================== Chargement ====================

  async charger() {
    this.chargement.set(true);
    try {
      this.lignes.set(await this.api.liste<Ligne>(this.config().url));
    } catch (e) {
      this.lignes.set([]);
      this.toast.erreur(ApiService.lireErreur(e).message, `Chargement : ${this.config().titre}`);
    } finally {
      this.chargement.set(false);
    }
  }

  private async chargerOptions(cfg: ConfigCrud) {
    const champs = cfg.champs.filter((c) => c.type === 'liste' && c.options);
    const parUrl = new Map<string, Promise<Ligne[]>>();
    const resultat: Record<string, Option[]> = {};
    await Promise.all(
      champs.map(async (c) => {
        const src = c.options!;
        if (!parUrl.has(src.url)) parUrl.set(src.url, this.api.liste<Ligne>(src.url).catch(() => []));
        const donnees = await parUrl.get(src.url)!;
        resultat[c.cle] = donnees
          .filter((x) => !src.filtre || src.filtre(x))
          .map((x) => ({ valeur: src.valeur ? src.valeur(x) : x['id'], libelle: src.libelle(x) }))
          .sort((a, b) => a.libelle.localeCompare(b.libelle, 'fr'));
      }),
    );
    this.options.set(resultat);
  }

  libelleOption(opts: Option[] | undefined, valeur: unknown): string {
    if (valeur === null || valeur === undefined) return '';
    return opts?.find((o) => o.valeur === valeur)?.libelle ?? `n° ${valeur}`;
  }

  optionsDe(cle: string): Option[] {
    return this.options()[cle] ?? [];
  }

  optionsFiltre(cle: string, champ?: string, fixes?: Option[]): Option[] {
    return fixes ?? this.options()[champ ?? cle] ?? [];
  }

  changerFiltre(cle: string, valeur: string) {
    this.valeursFiltres.update((f) => ({ ...f, [cle]: valeur }));
  }

  // ==================== Permissions ====================

  peut(action: 'creer' | 'modifier' | 'supprimer'): boolean {
    const b = this.base();
    return this.auth.aLaPermission(b ? `${b}.${action}` : null);
  }

  identifiant = (l: Ligne): number => (this.config().identifiant ? this.config().identifiant!(l) : (l['id'] ?? l['institutionId']));

  // ==================== Formulaire ====================

  ouvrirAjout() {
    const v: Valeurs = {};
    for (const c of this.config().champs) {
      if (c.type === 'localisation') v[this.cleLoc(c)] = {};
      else v[c.cle] = c.defaut ?? (c.type === 'case' ? false : null);
    }
    this.valeurs = v;
    this.existant.set(null);
    this.ouvrir();
  }

  async ouvrirModification(l: Ligne) {
    const cfg = this.config();
    let v: Valeurs;
    try {
      v = { ...(cfg.versFormulaire ? await cfg.versFormulaire(l, this.api) : l) };
    } catch (e) {
      this.toast.erreur(ApiService.lireErreur(e).message);
      return;
    }
    for (const c of cfg.champs.filter((x) => x.type === 'localisation')) {
      v[this.cleLoc(c)] = {};
      if (v[c.cle]) {
        try {
          v[this.cleLoc(c)] = await this.api.lire<Ligne>(`/locations/${v[c.cle]}`);
        } catch {
          /* localisation introuvable : champs vides */
        }
      }
    }
    this.valeurs = v;
    this.existant.set(l);
    this.ouvrir();
  }

  private ouvrir() {
    this.erreur.set('');
    this.erreursChamps.set({});
    this.formulaireOuvert.set(true);
  }

  fermer() {
    if (!this.enregistrement()) this.formulaireOuvert.set(false);
  }

  cleLoc(c: ChampFormulaire) {
    return `${c.cle}__loc`;
  }

  verrouille(c: ChampFormulaire) {
    return !!c.verrouilleEnModification && this.existant() !== null;
  }

  async enregistrer() {
    const cfg = this.config();
    const existant = this.existant();
    this.erreur.set('');
    this.erreursChamps.set({});

    // Contrôle des champs obligatoires avant l'envoi
    const manquants: Record<string, string> = {};
    for (const c of cfg.champs) {
      const v = this.valeurs[c.cle];
      if (c.requis && c.type !== 'case' && c.type !== 'localisation' && (v === null || v === undefined || String(v).trim() === '')) {
        manquants[c.cle] = 'Ce champ est obligatoire.';
      }
    }
    if (Object.keys(manquants).length) {
      this.erreursChamps.set(manquants);
      this.erreur.set('Veuillez remplir les champs obligatoires.');
      return;
    }

    this.enregistrement.set(true);
    try {
      const corps = await this.preparerCorps();
      if (cfg.enregistrer) {
        await cfg.enregistrer(corps, existant, this.api);
      } else if (existant) {
        await this.api.modifier(`${cfg.url}/${this.identifiant(existant)}`, corps);
      } else {
        await this.api.creer(cfg.url, corps);
      }
      this.toast.succes(existant ? `Modification de ${cfg.nomElement} enregistrée.` : `Ajout de ${cfg.nomElement} enregistré.`);
      this.formulaireOuvert.set(false);
      await this.charger();
    } catch (e) {
      const err = ApiService.lireErreur(e);
      this.erreur.set(err.message);
      this.erreursChamps.set(err.champs);
    } finally {
      this.enregistrement.set(false);
    }
  }

  /** Nettoie les valeurs et enregistre les localisations dans geo-service */
  private async preparerCorps(): Promise<Valeurs> {
    const corps: Valeurs = {};
    for (const c of this.config().champs) {
      let v = this.valeurs[c.cle];
      if (c.type === 'localisation') {
        const loc = this.valeurs[this.cleLoc(c)] ?? {};
        if (c.requis && (loc['latitude'] == null || loc['latitude'] === '' || loc['longitude'] == null || loc['longitude'] === '')) {
          throw new Error(`${c.libelle} : la latitude et la longitude sont obligatoires.`);
        }
        v = await this.enregistrerLocalisation(v, loc);
      } else if (c.type === 'case') {
        v = !!v;
      } else if (v === '' || v === undefined) {
        v = null;
      } else if (c.type === 'nombre' && v !== null) {
        v = Number(v);
      } else if (typeof v === 'string') {
        v = v.trim();
      }
      corps[c.cle] = v;
    }
    return corps;
  }

  private async enregistrerLocalisation(id: number | null, loc: Ligne): Promise<number | null> {
    const corps = Object.fromEntries(
      CHAMPS_LOCALISATION.map((f) => [f.cle, loc[f.cle] === '' || loc[f.cle] === undefined ? null : loc[f.cle]]),
    );
    const vide = Object.values(corps).every((x) => x === null);
    if (vide) return id ?? null;
    corps['polygone'] = loc['polygone'] ?? null;
    if (id) {
      await this.api.modifier(`/locations/${id}`, corps);
      return id;
    }
    const cree = await this.api.creer<Ligne>('/locations', corps);
    return cree['id'];
  }

  // ==================== Actions de ligne ====================

  private libelle(l: Ligne): string {
    const cfg = this.config();
    return cfg.libelleLigne ? cfg.libelleLigne(l) : (l['name'] ?? l['code'] ?? `n° ${this.identifiant(l)}`);
  }

  async basculerActif(l: Ligne) {
    const cfg = this.config();
    const cle = cfg.champActif!;
    const actif = !!l[cle];
    const ok = await this.confirm.demander({
      titre: actif ? 'Désactiver ?' : 'Activer ?',
      message: `${actif ? 'Désactiver' : 'Activer'} « ${this.libelle(l)} » ?`,
      boutonConfirmer: actif ? 'Désactiver' : 'Activer',
      ton: actif ? 'danger' : 'normal',
    });
    if (!ok) return;
    try {
      const base = cfg.versFormulaire ? await cfg.versFormulaire(l, this.api) : l;
      const corps: Valeurs = {};
      for (const c of cfg.champs) corps[c.cle] = base[c.cle] ?? null;
      corps[cle] = !actif;
      await this.api.modifier(`${cfg.url}/${this.identifiant(l)}`, corps);
      this.toast.succes(actif ? 'Élément désactivé.' : 'Élément activé.');
      await this.charger();
    } catch (e) {
      this.toast.erreur(ApiService.lireErreur(e).message);
    }
  }

  async supprimer(l: Ligne) {
    const cfg = this.config();
    const ok = await this.confirm.demander({
      titre: 'Supprimer ?',
      message: `Supprimer ${cfg.nomElement} « ${this.libelle(l)} » ? Cette action est définitive.`,
      boutonConfirmer: 'Supprimer',
      ton: 'danger',
    });
    if (!ok) return;
    try {
      if (cfg.supprimer) await cfg.supprimer(l, this.api);
      else await this.api.supprimer(`${cfg.url}/${this.identifiant(l)}`);
      this.toast.succes(`Suppression de ${cfg.nomElement} effectuée.`);
      await this.charger();
    } catch (e) {
      this.toast.erreur(ApiService.lireErreur(e).message);
    }
  }

  ouvrirSousListe(sl: SousListe, parent: Ligne) {
    this.sousListe.set({ sl, parent, config: sl.config(parent) });
  }

  icone(nom: string): NomIcone {
    return nom as NomIcone;
  }
}
