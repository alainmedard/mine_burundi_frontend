import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Commune, Province } from '../commune/commune.model';
import { CommuneService } from '../commune/commune.service';
import { Quartier, QuartierEnvoi } from './quartiers.model';
import { QuartierService } from './quartiers.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-quartiers',
  styleUrl: './quartiers.component.css',
  templateUrl: './quartiers.component.html',
})
export class QuartiersComponent implements OnInit {
  private service = inject(QuartierService);
  private communeService = inject(CommuneService);
  private cdr = inject(ChangeDetectorRef);

  quartiers: Quartier[] = [];
  communes: Commune[] = [];
  provinces: Province[] = [];
  afficherFormulaire = false;
  idEnModification: number | null = null;
  nouveau = this.vide();

  ngOnInit() {
    this.charger();
    this.chargerListes();
  }

  charger() {
  this.service.getAll().subscribe({
    next: (data) => {
      this.quartiers = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}
  chargerListes() {
    this.communeService.getAll().subscribe((data) => {
      this.communes = data;
      const vues = new Map<number, Province>();
      data.forEach((c) => {
        if (c.province) {
          vues.set(c.province.id, c.province);
        }
      });
      this.provinces = [...vues.values()];
    });
  }

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.nouveau = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(q: Quartier) {
    this.idEnModification = q.id;
    this.nouveau = {
      nom: q.nom,
      communeId: q.commune?.id ?? null,
      provinceId: q.province?.id ?? null,
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    if (
      !this.nouveau.nom.trim() ||
      this.nouveau.communeId === null ||
      this.nouveau.provinceId === null
    ) {
      return;
    }

    const data: QuartierEnvoi = {
      nom: this.nouveau.nom.trim(),
      province: { id: this.nouveau.provinceId },
      commune: { id: this.nouveau.communeId },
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

  supprimer(q: Quartier) {
    if (!confirm(`Supprimer le quartier ${q.nom} ?`)) {
      return;
    }

    this.service.supprimer(q.id).subscribe({
      next: () => this.charger(),
      error: () => alert('Suppression impossible.'),
    });
  }

  private vide() {
    return {
      nom: '',
      communeId: null as number | null,
      provinceId: null as number | null,
    };
  }
}