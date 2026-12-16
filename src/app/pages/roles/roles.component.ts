import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Permission } from '../permissions/permissions.model';
import { PermissionService } from '../permissions/permissions.service';
import { Role, RoleEnvoi } from './roles.model';
import { RoleService } from './roles.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-roles',
  styleUrl: './roles.component.css',
  templateUrl: './roles.component.html',
})
export class RolesComponent implements OnInit {
  private service = inject(RoleService);
  private permissionService = inject(PermissionService);
  private cdr = inject(ChangeDetectorRef);

  roles: Role[] = [];
  permissions: Permission[] = [];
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
      this.roles = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}

  chargerListes() {
    this.permissionService.getAll().subscribe((data) => (this.permissions = data));
  }

  // --- Format de la colonne « permissions » : ids séparés par des virgules (ex. "1,3,5") ---
  // Si ton format est différent, change seulement ces deux méthodes.

  private lirePermissions(texte: string | null): number[] {
    if (!texte) {
      return [];
    }
    return texte
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);
  }

  private ecrirePermissions(ids: number[]): string | null {
    if (ids.length === 0) {
      return null;
    }
    return [...ids].sort((a, b) => a - b).join(',');
  }

  // --- Affichage ---

  libellesPermissions(texte: string | null): string[] {
    return this.lirePermissions(texte).map((id) => {
      const p = this.permissions.find((x) => x.id === id);
      return p ? `${p.module} : ${p.action}` : `#${id}`;
    });
  }

  estCochee(id: number): boolean {
    return this.nouveau.permissionIds.includes(id);
  }

  basculer(id: number, event: Event) {
    const coche = (event.target as HTMLInputElement).checked;
    if (coche) {
      if (!this.estCochee(id)) {
        this.nouveau.permissionIds = [...this.nouveau.permissionIds, id];
      }
    } else {
      this.nouveau.permissionIds = this.nouveau.permissionIds.filter((x) => x !== id);
    }
  }

  // --- Formulaire ---

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.erreur = '';
    this.nouveau = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(r: Role) {
    this.idEnModification = r.idRole;
    this.erreur = '';
    this.nouveau = {
      nomRole: r.nomRole,
      permissionIds: this.lirePermissions(r.permissions),
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    const f = this.nouveau;
    if (!f.nomRole.trim()) {
      return;
    }

    const data: RoleEnvoi = {
      nomRole: f.nomRole.trim(),
      permissions: this.ecrirePermissions(f.permissionIds),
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
      return 'Données invalides : vérifiez le nom du rôle.';
    }
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    return 'Une erreur est survenue.';
  }

  private vide() {
    return {
      nomRole: '',
      permissionIds: [] as number[],
    };
  }
}