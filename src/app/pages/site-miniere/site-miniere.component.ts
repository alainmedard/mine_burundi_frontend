import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Commune, Province } from '../commune/commune.model';
import { CommuneService } from '../commune/commune.service';
import { ProvinceService } from '../provinces/provinces.service';
import { Quartier } from '../quartiers/quartiers.model';
import { QuartierService } from '../quartiers/quartiers.service';
import { SiteMinier, SiteMinierEnvoi } from './site-miniere.model';
import { SiteMinierService } from './site-miniere.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-site-miniere',
  styleUrl: './site-miniere.component.css',
  templateUrl: './site-miniere.component.html',
})
export class SiteMiniereComponent implements OnInit {
  private service = inject(SiteMinierService);
  private provinceService = inject(ProvinceService);
  private communeService = inject(CommuneService);
  private quartierService = inject(QuartierService);
  private cdr = inject(ChangeDetectorRef);

  // Les valeurs doivent être identiques aux constantes de l'enum StatutSite
  readonly statuts = [
    { valeur: 'actif', libelle: 'Actif' },
    { valeur: 'inactif', libelle: 'Inactif' },
    { valeur: 'fermé', libelle: 'Fermé' },
  ];

  sites: SiteMinier[] = [];
  provinces: Province[] = [];
  communes: Commune[] = [];
  quartiers: Quartier[] = [];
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
      this.sites = [...data];   // nouvelle référence (important)
      this.cdr.detectChanges();     // force Angular à rafraîchir le template
    },
    error: (err) => console.error(err)
  });
}

  chargerListes() {
    this.provinceService.getAll().subscribe((data) => (this.provinces = data));
    this.communeService.getAll().subscribe((data) => (this.communes = data));
    this.quartierService.getAll().subscribe((data) => (this.quartiers = data));
  }

  nomProvince(id: number | null): string {
    return this.provinces.find((p) => p.id === id)?.nom ?? '';
  }

  nomCommune(id: number | null): string {
    return this.communes.find((c) => c.id === id)?.nom ?? '';
  }

  nomQuartier(id: number | null): string {
    return this.quartiers.find((q) => q.id === id)?.nom ?? '';
  }

  libelleStatut(valeur: string): string {
    return this.statuts.find((st) => st.valeur === valeur?.toUpperCase())?.libelle ?? valeur;
  }

  classeStatut(valeur: string): string {
    switch (valeur?.toUpperCase()) {
      case 'ACTIF':
        return 'bg-green-100 text-green-700';
      case 'FERME':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  }

  ouvrirFormulaire() {
    this.idEnModification = null;
    this.erreur = '';
    this.nouveau = this.vide();
    this.afficherFormulaire = true;
  }

  ouvrirModification(s: SiteMinier) {
    this.idEnModification = s.id;
    this.erreur = '';
    this.nouveau = {
      codeSite: s.codeSite,
      nomSite: s.nomSite,
      provinceId: s.provinceId,
      communeId: s.communeId,
      quartierId: s.quartierId,
      latitude: s.latitude,
      longitude: s.longitude,
      superficie: s.superficie,
      statutSite: s.statutSite,
      dateDebut: s.dateDebut?.slice(0, 10) ?? '',
      dateFin: s.dateFin?.slice(0, 10) ?? '',
      description: s.description ?? '',
    };
    this.afficherFormulaire = true;
  }

  fermerFormulaire() {
    this.afficherFormulaire = false;
  }

  enregistrer() {
    const f = this.nouveau;
    if (!f.codeSite.trim() || !f.nomSite.trim()) {
      return;
    }

    const data: SiteMinierEnvoi = {
      codeSite: f.codeSite.trim(),
      nomSite: f.nomSite.trim(),
      provinceId: f.provinceId,
      communeId: f.communeId,
      quartierId: f.quartierId,
      latitude: f.latitude,
      longitude: f.longitude,
      superficie: f.superficie,
      statutSite: f.statutSite,
      dateDebut: f.dateDebut || null,
      dateFin: f.dateFin || null,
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

  supprimer(s: SiteMinier) {
    if (!confirm(`Supprimer le site ${s.nomSite} ?`)) {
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
      return 'Données invalides : vérifiez les champs obligatoires et les dates.';
    }
    if (e.status === 0) {
      return 'Impossible de joindre le serveur.';
    }
    return 'Une erreur est survenue.';
  }

  private vide() {
    return {
      codeSite: '',
      nomSite: '',
      provinceId: null as number | null,
      communeId: null as number | null,
      quartierId: null as number | null,
      latitude: null as number | null,
      longitude: null as number | null,
      superficie: null as number | null,
      statutSite: 'actif',
      dateDebut: '',
      dateFin: '',
      description: '',
    };
  }
}