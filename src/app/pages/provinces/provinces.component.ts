import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Province } from '../commune/commune.model';
import { ProvinceEnvoi } from './provinces.model';
import { ProvinceService } from './provinces.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule],
  selector: 'app-provinces',
  styleUrl: './provinces.component.css',
  templateUrl: './provinces.component.html',
})
export class ProvincesComponent implements OnInit {
  private service = inject(ProvinceService);
  private cdr = inject(ChangeDetectorRef);

  provinces: Province[] = [];
  afficherFormulaire = false;
  idEnModification: number | null = null;
  nouvelle = this.vide();

  ngOnInit() {
    this.charger();
  }

   charger() {
  this.service.getAll().subscribe({
    next: (data) => {
      this.provinces = [...data];   // nouvelle référence (important)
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

  ouvrirModification(p: Province) {
    this.idEnModification = p.id;
    this.nouvelle = {
      nom: p.nom ?? '',
      chefLieu: p.chefLieu ?? '',
      statut: p.statut ?? 'active',
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    if (!this.nouvelle.nom.trim()) {
      return;
    }

    const data: ProvinceEnvoi = {
      nom: this.nouvelle.nom.trim(),
      chefLieu: this.nouvelle.chefLieu.trim(),
      statut: this.nouvelle.statut,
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
      error: () => alert("Enregistrement impossible."),
    });
  }

  supprimer(p: Province) {
    if (!confirm(`Supprimer la province ${p.nom} ?`)) {
      return;
    }

    this.service.supprimer(p.id).subscribe({
      next: () => this.charger(),
      error: () =>
        alert('Suppression impossible : cette province est peut-être utilisée par des communes.'),
    });
  }

  private vide() {
    return {
      nom: '',
      chefLieu: '',
      statut: 'active' as 'active' | 'inactive',
    };
  }
}