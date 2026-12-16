// ============================================================
// stock-non-traite.component.ts : la LOGIQUE de la page.
// Elle charge les données, ouvre/ferme le formulaire et enregistre.
// ============================================================
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
// '../../' = on remonte de 2 dossiers (stock-non-traite -> stock -> pages)
import { SiteMinier } from '../../site-miniere/site-miniere.model';
import { SiteMinierService } from '../../site-miniere/site-miniere.service';
import { SocieteMiniere } from '../../societe-miniere/societe-miniere.model';
import { SocieteMiniereService } from '../../societe-miniere/societe-miniere.service';
import { Utilisateur } from '../../utilisateurs/utilisateurs.model';
import { UtilisateurService } from '../../utilisateurs/utilisateurs.service';
import { StockNonTraite, StockNonTraiteEnvoi } from './stock-non-traite.model';
import { StockNonTraiteService } from './stock-non-traite.service';
import { ToastService } from '../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../shared/components/common/page-header/page-header.component';
import {
  ActionsDirective,
  CelluleDirective,
  Colonne,
  DataTableComponent,
} from '../../../shared/components/ui/data-table/data-table.component';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';

@Component({
  // FormsModule : pour [(ngModel)]   DatePipe : pour | date   DecimalPipe : pour | number
  imports: [
    FormsModule,
    DatePipe,
    DecimalPipe,
    PageHeaderComponent,
    DataTableComponent,
    CelluleDirective,
    ActionsDirective,
    IconeComponent,
  ],
  selector: 'app-stock-non-traite',
  styleUrl: './stock-non-traite.component.css',
  templateUrl: './stock-non-traite.component.html',
})
export class StockNonTraiteComponent implements OnInit {
  // --- 1. Les services ---
  private service = inject(StockNonTraiteService);
  private siteService = inject(SiteMinierService);
  private societeService = inject(SocieteMiniereService);
  private utilisateurService = inject(UtilisateurService);
  private cdr = inject(ChangeDetectorRef);
  private toast = inject(ToastService);

  // Suggestions pour les champs libres
  readonly unites = ['kg', 'tonne', 'g'];
  readonly devises = ['BIF', 'USD', 'EUR'];

  // --- 2. Les données affichées dans la page ---
  stocks: StockNonTraite[] = []; // le tableau
  chargement = true;

  // Colonnes du tableau. « valeur » sert à la recherche, au tri et à l'export CSV.
  readonly colonnes: Colonne<StockNonTraite>[] = [
    { cle: 'dateReception', titre: 'Réception', type: 'date' },
    { cle: 'provenance', titre: 'Provenance', valeur: (s) => `${this.nomSite(s.provenanceSiteId)} ${this.nomSociete(s.provenanceSocieteId)}`.trim() },
    { cle: 'lot', titre: 'Lot / Tags', valeur: (s) => [s.numeroLot, s.serieTag, s.numeroTag].filter(Boolean).join(' ') },
    { cle: 'quantite', titre: 'Quantité', type: 'nombre' },
    { cle: 'uniteMesure', titre: 'Unité', triable: false },
    { cle: 'qualite', titre: 'Qualité / Prix', valeur: (s) => s.qualite ?? '' },
    { cle: 'status', titre: 'Statut' },
    { cle: 'createdBy', titre: 'Enregistré par', valeur: (s) => this.nomUtilisateur(s.createdBy) },
  ];
  sites: SiteMinier[] = []; // liste déroulante « site de provenance »
  societes: SocieteMiniere[] = []; // liste déroulante « société de provenance »
  utilisateurs: Utilisateur[] = []; // liste déroulante « enregistré par »

  // --- 3. L'état du formulaire ---
  afficherFormulaire = false;
  idEnModification: number | null = null; // null = ajout, un nombre = modification
  erreur = ''; // message affiché en rouge dans le formulaire
  nouveau = this.vide(); // les valeurs tapées dans le formulaire

  // Lancé automatiquement à l'ouverture de la page
  ngOnInit() {
    this.charger();
    this.chargerListes();
  }

  // --- 4. Chargement ---
  charger() {
    this.service.getAll().subscribe({
      next: (data) => {
        this.stocks = [...data]; // nouvelle référence (important)
        this.chargement = false;
        this.cdr.detectChanges(); // force Angular à rafraîchir le template
      },
      error: (err: HttpErrorResponse) => {
        this.chargement = false;
        this.toast.erreur(this.messageErreur(err), 'Chargement impossible');
        this.cdr.detectChanges();
      },
    });
  }

  chargerListes() {
    // Nouvelle référence de « stocks » : le tableau recalcule les noms affichés
    const rafraichir = () => {
      this.stocks = [...this.stocks];
      this.cdr.detectChanges();
    };
    this.siteService.getAll().subscribe((data) => { this.sites = data; rafraichir(); });
    this.societeService.getAll().subscribe((data) => { this.societes = data; rafraichir(); });
    this.utilisateurService.getAll().subscribe((data) => { this.utilisateurs = data; rafraichir(); });
  }

  // --- 5. Aides pour l'affichage ---

  // Statuts proposés : les valeurs de base + celles déjà présentes dans les données
  get statuts(): string[] {
    const existants = this.stocks.map((s) => s.status).filter((s): s is string => !!s);
    return [...new Set(['Actif', 'Inactif', ...existants])];
  }

  // Retrouver un NOM à partir d'un ID
  nomSite(id: number | null): string {
    return this.sites.find((s) => s.id === id)?.nomSite ?? '';
  }

  nomSociete(id: number | null): string {
    return this.societes.find((s) => s.id === id)?.nom ?? '';
  }

  nomUtilisateur(id: number | null): string {
    const u = this.utilisateurs.find((x) => x.id === id);
    return u ? `${u.prenom} ${u.nom}` : '';
  }

  // Couleur du badge de statut
  classeStatut(status: string | null): string {
    return status?.toLowerCase() === 'actif'
      ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500'
      : 'bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-gray-300';
  }

  // --- 6. Ouvrir / fermer le formulaire ---

  // Bouton « + Ajouter » : formulaire vide
  ouvrirFormulaire() {
    this.idEnModification = null;
    this.erreur = '';
    this.nouveau = this.vide();
    this.afficherFormulaire = true;
  }

  // Icône « crayon » : formulaire rempli avec la ligne cliquée
  ouvrirModification(s: StockNonTraite) {
    this.idEnModification = s.id;
    this.erreur = '';
    this.nouveau = {
      comptoirId: s.comptoirId,
      provenanceSiteId: s.provenanceSiteId,
      numeroSerie: s.numeroSerie ?? '',
      numeroTag: s.numeroTag ?? '',
      serieTag: s.serieTag ?? '',
      provenanceSocieteId: s.provenanceSocieteId,
      materiauId: s.materiauId,
      quantite: s.quantite,
      uniteMesure: s.uniteMesure ?? '',
      numeroLot: s.numeroLot ?? '',
      dateReception: s.dateReception.slice(0, 10), // garde seulement aaaa-mm-jj
      nombreTagsReel: s.nombreTagsReel,
      status: s.status ?? 'Actif',
      qualite: s.qualite ?? '',
      prixAchat: s.prixAchat,
      devise: s.devise ?? '',
      observations: s.observations ?? '',
      createdBy: s.createdBy, // le créateur ne change pas
      extraitOriginalId: s.extraitOriginalId,
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  // --- 7. Enregistrer (ajout OU modification) ---
  enregistrer() {
    const f = this.nouveau;

    // Champs obligatoires côté API : quantite, dateReception, createdBy
    if (f.quantite === null || !f.dateReception || f.createdBy === null) {
      this.erreur = 'Remplissez tous les champs obligatoires (*).';
      return;
    }

    if (f.quantite <= 0) {
      this.erreur = 'La quantité doit être supérieure à zéro.';
      return;
    }

    // texte vide -> null
    const texte = (v: string) => v.trim() || null;

    const data: StockNonTraiteEnvoi = {
      comptoirId: f.comptoirId,
      provenanceSiteId: f.provenanceSiteId,
      numeroSerie: texte(f.numeroSerie),
      numeroTag: texte(f.numeroTag),
      serieTag: texte(f.serieTag),
      provenanceSocieteId: f.provenanceSocieteId,
      materiauId: f.materiauId,
      quantite: f.quantite,
      uniteMesure: texte(f.uniteMesure),
      numeroLot: texte(f.numeroLot),
      dateReception: f.dateReception,
      nombreTagsReel: f.nombreTagsReel,
      status: f.status || null,
      qualite: texte(f.qualite),
      prixAchat: f.prixAchat,
      devise: texte(f.devise),
      observations: texte(f.observations),
      createdBy: f.createdBy,
      extraitOriginalId: f.extraitOriginalId,
    };

    // Ajout ou modification : on choisit la requête, puis un seul subscribe
    const requete =
      this.idEnModification === null
        ? this.service.ajouter(data)
        : this.service.modifier(this.idEnModification, data);

    requete.subscribe({
      next: () => {
        this.toast.succes(this.idEnModification === null ? 'Réception enregistrée.' : 'Réception modifiée.');
        this.charger(); // recharger le tableau
        this.fermerFormulaire();
      },
      error: (e: HttpErrorResponse) => {
        this.erreur = this.messageErreur(e);
        this.cdr.detectChanges();
      },
    });
  }

  // Transforme une erreur HTTP en phrase lisible
  private messageErreur(e: HttpErrorResponse): string {
    // 0. Serveur éteint ou bloqué (CORS) : à tester en premier
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    // 1. Texte renvoyé par Spring (par exemple une erreur 409)
    if (typeof e.error === 'string' && e.error) {
      return e.error;
    }
    // 2. Erreurs de @Valid : une liste de messages écrits dans le DTO Java
    if (Array.isArray(e.error?.errors) && e.error.errors.length > 0) {
      return e.error.errors
        .map((x: { defaultMessage?: string }) => x.defaultMessage)
        .filter(Boolean)
        .join(' ; ');
    }
    // 3. Message général de Spring
    if (e.error?.message) {
      return e.error.message;
    }
    return 'Une erreur est survenue.';
  }

  // Valeurs de départ du formulaire
  // Convention : null pour un nombre/une liste, '' pour un texte.
  private vide() {
    return {
      comptoirId: null as number | null,
      provenanceSiteId: null as number | null,
      numeroSerie: '',
      numeroTag: '',
      serieTag: '',
      provenanceSocieteId: null as number | null,
      materiauId: null as number | null,
      quantite: null as number | null,
      uniteMesure: 'kg',
      numeroLot: '',
      dateReception: '',
      nombreTagsReel: null as number | null,
      status: 'Actif',
      qualite: '',
      prixAchat: null as number | null,
      devise: 'BIF',
      observations: '',
      createdBy: null as number | null,
      extraitOriginalId: null as number | null,
    };
  }
}
