import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SiteMinier } from '../../site-miniere/site-miniere.model';
import { SiteMinierService } from '../../site-miniere/site-miniere.service';
import { SocieteMiniere } from '../../societe-miniere/societe-miniere.model';
import { SocieteMiniereService } from '../../societe-miniere/societe-miniere.service';
import { Utilisateur } from '../../utilisateurs/utilisateurs.model';
import { UtilisateurService } from '../../utilisateurs/utilisateurs.service';
import { MateriauExtrait, MateriauExtraitEnvoi } from './materiauxtraite.model';
import { MateriauExtraitService } from './materiauxtraite.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-materiaux',
  standalone: true,
  imports: [FormsModule, DatePipe, DecimalPipe],
  templateUrl: './materiaux.component.html',
  styleUrl: './materiaux.component.css',
})
export class MateriauxComponent implements OnInit {
  private service = inject(MateriauExtraitService);
  private siteService = inject(SiteMinierService);
  private societeService = inject(SocieteMiniereService);
  private utilisateurService = inject(UtilisateurService);

  // Suggestions : à compléter avec les valeurs utilisées par ton API
  readonly unites = ['kg', 'tonne', 'g', 'm³', 'L'];
  readonly statuts = ['en attente', 'traité'];
  private cdr = inject(ChangeDetectorRef);

  materiaux: MateriauExtrait[] = [];
  sites: SiteMinier[] = [];
  societes: SocieteMiniere[] = [];
  utilisateurs: Utilisateur[] = [];
  afficherFormulaire = false;
  idEnModification: number | null = null;
  erreur = '';
  nouveau = this.vide();

  ngOnInit() {
    this.charger();
    this.chargerListes();
  }

  charger() {
  this.service.getAll().subscribe({
    next: (data) => {
      this.materiaux = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}

  chargerListes() {
    this.siteService.getAll().subscribe((data) => (this.sites = data));
    this.societeService.getAll().subscribe((data) => (this.societes = data));
    this.utilisateurService.getAll().subscribe((data) => (this.utilisateurs = data));
  }

  // Types déjà utilisés, proposés comme suggestions
  get types(): string[] {
    return [...new Set(this.materiaux.map((m) => m.typeMateriau))];
  }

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

  classeStatut(status: string): string {
    const v = status?.toLowerCase();
    if (v === 'en attente') {
      return 'bg-yellow-100 text-yellow-700';
    }
    if (v === 'rejeté' || v === 'refusé') {
      return 'bg-red-100 text-red-700';
    }
    return 'bg-green-100 text-green-700';
  }

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.erreur = '';
    this.nouveau = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(m: MateriauExtrait) {
    this.idEnModification = m.id;
    this.erreur = '';
    this.nouveau = {
      typeMateriau: m.typeMateriau,
      siteMiniere: m.siteMiniere,
      societeId: m.societeId,
      userId: m.userId,
      quantite: m.quantite,
      uniteMesure: m.uniteMesure ?? '',
      dateExtraction: m.dateExtraction.slice(0, 10),
      status: m.status,
      siteDestination: m.siteDestination,
      societeDestination: m.societeDestination,
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    const f = this.nouveau;

    if (
      !f.typeMateriau.trim() ||
      f.siteMiniere === null ||
      f.societeId === null ||
      f.userId === null ||
      f.quantite === null ||
      f.quantite <= 0 ||
      !f.dateExtraction ||
      !f.status.trim()
    ) {
      this.erreur = 'Remplissez tous les champs obligatoires (quantité supérieure à 0).';
      return;
    }

    const data: MateriauExtraitEnvoi = {
      typeMateriau: f.typeMateriau.trim(),
      siteMiniere: f.siteMiniere,
      societeId: f.societeId,
      userId: f.userId,
      quantite: f.quantite,
      uniteMesure: f.uniteMesure.trim() || null,
      dateExtraction: f.dateExtraction,
      status: f.status.trim(),
      siteDestination: f.siteDestination,
      societeDestination: f.societeDestination,
    };

    const requete =
      this.idEnModification === null
        ? this.service.ajouter(data)
        : this.service.modifier(this.idEnModification, data);

    requete.subscribe({
      next: () => {
        this.charger();
        this.fermerFormulaire();
      },
      error: (e: HttpErrorResponse) => (this.erreur = this.messageErreur(e)),
    });
  }

  supprimer(m: MateriauExtrait) {
    if (!confirm(`Supprimer cette extraction de ${m.typeMateriau} ?`)) {
      return;
    }

    this.service.supprimer(m.id).subscribe({
      next: () => this.charger(),
      error: (e: HttpErrorResponse) => alert(this.messageErreur(e)),
    });
  }

  private messageErreur(e: HttpErrorResponse): string {
    if (typeof e.error === 'string' && e.error) {
      return e.error;
    }
    if (e.error?.message) {
      return e.error.message;
    }
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    if (e.status === 500) {
      return 'Erreur du serveur : vérifiez les champs obligatoires.';
    }
    return 'Une erreur est survenue.';
  }

  private vide() {
    return {
      typeMateriau: '',
      siteMiniere: null as number | null,
      societeId: null as number | null,
      userId: null as number | null,
      quantite: null as number | null,
      uniteMesure: 'kg',
      dateExtraction: '',
      status: 'en attente',
      siteDestination: null as number | null,
      societeDestination: null as number | null,
    };
  }
}