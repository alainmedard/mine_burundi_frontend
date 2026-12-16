import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Permission, PermissionEnvoi } from './permissions.model';
import { PermissionService } from './permissions.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule],
  selector: 'app-permissions',
  styleUrl: './permissions.component.css',
  templateUrl: './permissions.component.html',
})
export class PermissionsComponent implements OnInit {
  private service = inject(PermissionService);
  private cdr = inject(ChangeDetectorRef);

  permissions: Permission[] = [];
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
      this.permissions = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}

  // Modules déjà utilisés, proposés comme suggestions dans le formulaire
  get modules(): string[] {
    return [...new Set(this.permissions.map((p) => p.module))];
  }

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.erreur = '';
    this.nouvelle = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(p: Permission) {
    this.idEnModification = p.id;
    this.erreur = '';
    this.nouvelle = {
      module: p.module,
      action: p.action,
      description: p.description ?? '',
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    const f = this.nouvelle;
    if (!f.module.trim() || !f.action.trim()) {
      return;
    }

    const data: PermissionEnvoi = {
      module: f.module.trim(),
      action: f.action.trim(),
      description: f.description.trim() || null,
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

  private messageErreur(e: HttpErrorResponse): string {
    if (typeof e.error === 'string' && e.error) {
      return e.error;
    }
    if (e.error?.message) {
      return e.error.message;
    }
    if (e.status === 400) {
      return 'Données invalides : le module et l\'action sont obligatoires.';
    }
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    return 'Une erreur est survenue.';
  }

  private vide() {
    return {
      module: '',
      action: '',
      description: '',
    };
  }
}