// ============================================================
// stock-traite.component.ts : la LOGIQUE de la page.
// Elle charge les données, ouvre/ferme le formulaire et enregistre.
// ============================================================
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
// '../../' = on remonte de 2 dossiers (stock-traite -> stock -> pages)
import { SiteMinier } from '../../site-miniere/site-miniere.model';
import { SiteMinierService } from '../../site-miniere/site-miniere.service';
import { Utilisateur } from '../../utilisateurs/utilisateurs.model';
import { UtilisateurService } from '../../utilisateurs/utilisateurs.service';
import { StockTraite, StockTraiteEnvoi } from './stock-traite.model';
import { StockTraiteService } from './stock-traite.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  // FormsModule : pour [(ngModel)]   DatePipe : pour | date   DecimalPipe : pour | number
  imports: [FormsModule, DatePipe, DecimalPipe],
  selector: 'app-stock-traite',
  styleUrl: './stock-traite.component.css',
  templateUrl: './stock-traite.component.html',
})
export class StockTraiteComponent implements OnInit {
  // --- 1. Les services (ADAPTER : le service de TA page + ceux des listes déroulantes) ---
  private service = inject(StockTraiteService);
  private siteService = inject(SiteMinierService);
  private utilisateurService = inject(UtilisateurService);
  private cdr = inject(ChangeDetectorRef);

  // Suggestions pour le champ « unité » (le champ reste libre)
  readonly unites = ['kg', 'tonne', 'g'];

  // --- 2. Les données affichées dans la page ---
  stocks: StockTraite[] = []; // le tableau
  sites: SiteMinier[] = []; // liste déroulante « site minier »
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
      this.stocks = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}
  chargerListes() {
    this.siteService.getAll().subscribe((data) => (this.sites = data));
    this.utilisateurService.getAll().subscribe((data) => (this.utilisateurs = data));
  }

  // --- 5. Aides pour l'affichage ---

  // Types de matériau déjà utilisés : proposés en suggestion dans le formulaire
  get types(): string[] {
    const existants = this.stocks
      .map((s) => s.typeMateriauTraite)
      .filter((t): t is string => !!t);
    return [...new Set(existants)]; // Set = supprime les doublons
  }

  // Statuts proposés : les valeurs de base + celles déjà présentes dans les données
  get statuts(): string[] {
    const existants = this.stocks.map((s) => s.status).filter((s): s is string => !!s);
    return [...new Set(['Actif', 'Inactif', ...existants])];
  }

  // Retrouver un NOM à partir d'un ID (le tableau n'affiche que des ids sinon)
  nomSite(id: number | null): string {
    return this.sites.find((s) => s.id === id)?.nomSite ?? '';
  }

  nomUtilisateur(id: number | null): string {
    const u = this.utilisateurs.find((x) => x.id === id);
    return u ? `${u.prenom} ${u.nom}` : '';
  }

  // Couleur du badge de statut
  classeStatut(status: string | null): string {
    return status?.toLowerCase() === 'actif'
      ? 'bg-green-100 text-green-700'
      : 'bg-gray-100 text-gray-700';
  }

  // Déchets = quantité avant - quantité après (arrondi à 3 décimales)
  // Appelée à chaque changement des deux quantités. Le champ « déchets » reste modifiable.
  majDechets() {
    const f = this.nouveau;
    if (f.quantiteAvantTraitement !== null && f.quantiteApresTraitement !== null) {
      f.dechetsTraitement =
        Math.round((f.quantiteAvantTraitement - f.quantiteApresTraitement) * 1000) / 1000;
    }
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
  ouvrirModification(s: StockTraite) {
    this.idEnModification = s.id;
    this.erreur = '';
    this.nouveau = {
      stockTraiteSiteId: s.stockTraiteSiteId,
      comptoirId: s.comptoirId,
      siteMinierId: s.siteMinierId,
      materiauId: s.materiauId,
      typeMateriauTraite: s.typeMateriauTraite ?? '', // ?? '' : null devient un texte vide
      quantiteAvantTraitement: s.quantiteAvantTraitement,
      quantiteApresTraitement: s.quantiteApresTraitement,
      dechetsTraitement: s.dechetsTraitement,
      uniteMesure: s.uniteMesure,
      teneur: s.teneur,
      dateTraitement: s.dateTraitement.slice(0, 10), // garde seulement aaaa-mm-jj
      observations: s.observations ?? '',
      status: s.status ?? 'Actif',
      createdBy: s.createdBy, // le créateur ne change pas
      updatedBy: null, // à choisir : qui modifie ?
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  // --- 7. Enregistrer (ajout OU modification) ---
  enregistrer() {
    const f = this.nouveau;
    const creation = this.idEnModification === null;

    // Vérifier les champs obligatoires. Après ce « if », TypeScript sait que
    // les champs testés ne sont plus null.
    if (
      f.stockTraiteSiteId === null ||
      f.comptoirId === null ||
      f.siteMinierId === null ||
      f.quantiteAvantTraitement === null ||
      f.quantiteApresTraitement === null ||
      f.dechetsTraitement === null ||
      !f.uniteMesure.trim() ||
      !f.dateTraitement ||
      f.createdBy === null ||
      (!creation && f.updatedBy === null)
    ) {
      this.erreur = 'Remplissez tous les champs obligatoires (*).';
      return;
    }

    // Règle de bon sens (tu peux la retirer si elle ne convient pas)
    if (f.quantiteApresTraitement > f.quantiteAvantTraitement) {
      this.erreur = 'La quantité après traitement ne peut pas dépasser la quantité avant.';
      return;
    }

    // Construire ce qu'on envoie à l'API (mêmes noms que StockTraiteEnvoi)
    const data: StockTraiteEnvoi = {
      stockTraiteSiteId: f.stockTraiteSiteId,
      comptoirId: f.comptoirId,
      siteMinierId: f.siteMinierId,
      materiauId: f.materiauId,
      typeMateriauTraite: f.typeMateriauTraite.trim() || null, // texte vide -> null
      quantiteAvantTraitement: f.quantiteAvantTraitement,
      quantiteApresTraitement: f.quantiteApresTraitement,
      dechetsTraitement: f.dechetsTraitement,
      uniteMesure: f.uniteMesure.trim(),
      teneur: f.teneur,
      dateTraitement: f.dateTraitement,
      observations: f.observations.trim() || null,
      status: f.status || null,
      createdBy: f.createdBy,
      updatedBy: creation ? null : f.updatedBy,
    };

    // Ajout ou modification : on choisit la requête, puis un seul subscribe
    const requete =
      this.idEnModification === null
        ? this.service.ajouter(data)
        : this.service.modifier(this.idEnModification, data);

    requete.subscribe({
      next: () => {
        this.charger(); // recharger le tableau
        this.fermerFormulaire();
      },
      error: (e: HttpErrorResponse) => (this.erreur = this.messageErreur(e)),
    });
  }

  // Transforme une erreur HTTP en phrase lisible
  private messageErreur(e: HttpErrorResponse): string {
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
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    return 'Une erreur est survenue.';
  }

  // Valeurs de départ du formulaire (ADAPTER : un champ par champ de l'API)
  // Convention : null pour un nombre/une liste, '' pour un texte.
  private vide() {
    return {
      stockTraiteSiteId: null as number | null,
      comptoirId: null as number | null,
      siteMinierId: null as number | null,
      materiauId: null as number | null,
      typeMateriauTraite: '',
      quantiteAvantTraitement: null as number | null,
      quantiteApresTraitement: null as number | null,
      dechetsTraitement: null as number | null,
      uniteMesure: 'kg',
      teneur: null as number | null,
      dateTraitement: '',
      observations: '',
      status: 'Actif',
      createdBy: null as number | null,
      updatedBy: null as number | null,
    };
  }
}