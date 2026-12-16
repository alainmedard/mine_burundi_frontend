import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Commune } from './commune.model';
import { CommuneService } from './commune.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule],
  selector: 'app-commune',
  styleUrl: './commune.component.css',
  templateUrl: './commune.component.html',
})
export class CommuneComponent implements OnInit {
  private service = inject(CommuneService);
   private cdr = inject(ChangeDetectorRef);

  communes: Commune[] = [];
  afficherFormulaire = false;
  idEnModification: number | null = null;
  nouvelle = this.vide();

  ngOnInit() {
    this.charger();
  }

  charger() {
  this.service.getAll().subscribe({
    next: (data) => {
      this.communes = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.nouvelle = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(c: Commune) {
    this.idEnModification = c.id;
    this.nouvelle = {
      nom: c.nom,
      statut: c.statut,
      provinces_id: c.province?.id ?? null,
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    if (!this.nouvelle.nom.trim() || this.nouvelle.provinces_id === null) {
      return;
    }

    const data = {
      nom: this.nouvelle.nom.trim(),
      statut: this.nouvelle.statut,
      province: { id: this.nouvelle.provinces_id },
    };

    if (this.idEnModification === null) {
      this.service.ajouter(data).subscribe(() => {
        this.charger();
        this.fermerFormulaire();
      });
    } else {
      this.service.modifier(this.idEnModification, data).subscribe(() => {
        this.charger();
        this.fermerFormulaire();
      });
    }
  }

  supprimer(c: Commune) {
    if (!confirm(`Supprimer la commune ${c.nom} ?`)) {
      return;
    }

    this.service.supprimer(c.id).subscribe({
      next: () => this.charger(),
      error: () =>
        alert('Suppression impossible : cette commune est peut-être utilisée ailleurs.'),
    });
  }

  private vide() {
    return {
      nom: '',
      statut: 'active' as 'active' | 'inactive',
      provinces_id: null as number | null,
    };
  }
}