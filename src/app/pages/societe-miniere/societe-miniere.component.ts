import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SocieteMiniere, SocieteMiniereEnvoi } from './societe-miniere.model';
import { SocieteMiniereService } from './societe-miniere.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-societe-miniere',
  styleUrl: './societe-miniere.component.css',
  templateUrl: './societe-miniere.component.html',
})
export class SocieteMiniereComponent implements OnInit {
  private service = inject(SocieteMiniereService);
  private cdr = inject(ChangeDetectorRef);

  societes: SocieteMiniere[] = [];
  afficherFormulaire = false;
  idEnModification: number | null = null;
  erreur = '';
  nouvelle = this.vide();

  ngOnInit() {
    this.charger();
  }

  charger() {
  this.service.getAll().subscribe({
    next: (data) => {
      this.societes = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.erreur = '';
    this.nouvelle = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(s: SocieteMiniere) {
    this.idEnModification = s.id;
    this.erreur = '';
    this.nouvelle = {
      nom: s.nom,
      provinceId: s.provinceId,
      communeId: s.communeId,
      quartierId: s.quartierId,
      contactTel: s.contactTel ?? '',
      contactEmail: s.contactEmail ?? '',
      statutLegal: s.statutLegal ?? '',
      type: s.type ?? '',
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    const f = this.nouvelle;
    if (!f.nom.trim()) {
      return;
    }

    const data: SocieteMiniereEnvoi = {
      nom: f.nom.trim(),
      provinceId: f.provinceId,
      communeId: f.communeId,
      quartierId: f.quartierId,
      contactTel: f.contactTel.trim() || null,
      contactEmail: f.contactEmail.trim() || null,
      statutLegal: f.statutLegal.trim() || null,
      type: f.type.trim() || null,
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

  supprimer(s: SocieteMiniere) {
    if (!confirm(`Supprimer la société ${s.nom} ?`)) {
      return;
    }

    this.service.supprimer(s.id).subscribe({
      next: () => this.charger(),
      error: (e: HttpErrorResponse) => alert(this.messageErreur(e)),
    });
  }

  private messageErreur(e: HttpErrorResponse): string {
    if (typeof e.error === 'string' && e.error) {
      return e.error;
    }
    if (e.status === 400) {
      return "Données invalides : vérifiez le nom et l'adresse email.";
    }
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    return 'Une erreur est survenue.';
  }

  private vide() {
    return {
      nom: '',
      provinceId: null as number | null,
      communeId: null as number | null,
      quartierId: null as number | null,
      contactTel: '',
      contactEmail: '',
      statutLegal: '',
      type: '',
    };
  }
}