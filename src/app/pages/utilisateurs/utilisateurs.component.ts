import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Province } from '../commune/commune.model';
import { ProvinceService } from '../provinces/provinces.service';
import { Role } from '../roles/roles.model';
import { RoleService } from '../roles/roles.service';
import { Utilisateur, UtilisateurEnvoi } from './utilisateurs.model';
import { UtilisateurService } from './utilisateurs.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-utilisateurs',
  styleUrl: './utilisateurs.component.css',
  templateUrl: './utilisateurs.component.html',
})
export class UtilisateursComponent implements OnInit {
  private service = inject(UtilisateurService);
  private roleService = inject(RoleService);
  private provinceService = inject(ProvinceService);
  private cdr = inject(ChangeDetectorRef);

  readonly statuts = [
    { valeur: 'active', libelle: 'Actif' },
    { valeur: 'inactive', libelle: 'Inactif' },
  ];

  utilisateurs: Utilisateur[] = [];
  roles: Role[] = [];
  provinces: Province[] = [];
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
      this.utilisateurs = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}

  chargerListes() {
    this.roleService.getAll().subscribe((data) => (this.roles = data));
    this.provinceService.getAll().subscribe((data) => (this.provinces = data));
  }

  nomRole(id: number | null): string {
    return this.roles.find((r) => r.idRole === id)?.nomRole ?? '';
  }

  libelleStatut(valeur: string): string {
    return this.statuts.find((st) => st.valeur === valeur)?.libelle ?? valeur;
  }

  classeStatut(valeur: string): string {
    return valeur === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';
  }

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.erreur = '';
    this.nouveau = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(u: Utilisateur) {
    this.idEnModification = u.id;
    this.erreur = '';
    this.nouveau = {
      nom: u.nom,
      prenom: u.prenom,
      email: u.email ?? '',
      cni: u.cni,
      telephone: u.telephone,
      departement: u.departement ?? '',
      province: u.province,
      password: '',
      role: u.role,
      statut: u.statut,
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    const f = this.nouveau;
    const creation = this.idEnModification === null;

    if (!f.nom.trim() || !f.prenom.trim() || !f.cni.trim() || !f.telephone.trim()) {
      return;
    }
    if (creation && !f.password) {
      return;
    }

    const data: UtilisateurEnvoi = {
      nom: f.nom.trim(),
      prenom: f.prenom.trim(),
      email: f.email.trim() || null,
      cni: f.cni.trim(),
      telephone: f.telephone.trim(),
      departement: f.departement.trim() || null,
      province: f.province,
      role: f.role,
      statut: f.statut,
    };
    if (f.password) {
      data.password = f.password;
    }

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

  supprimer(u: Utilisateur) {
    if (!confirm(`Supprimer l'utilisateur ${u.prenom} ${u.nom} ?`)) {
      return;
    }

    this.service.supprimer(u.id).subscribe({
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
    if (e.status === 400) {
      return 'Données invalides : nom, prénom, CNI, téléphone et mot de passe sont obligatoires, et l\'email doit être valide.';
    }
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    return 'Une erreur est survenue.';
  }

  private vide() {
    return {
      nom: '',
      prenom: '',
      email: '',
      cni: '',
      telephone: '',
      departement: '',
      province: null as string | null,
      password: '',
      role: null as number | null,
      statut: 'active',
    };
  }
}