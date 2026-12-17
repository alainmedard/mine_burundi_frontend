// ============================================================
// referentiels.pages.ts : pages du menu Administration > Référentiels.
//  - geo-service         : versions, provinces, communes, zones, collines, antennes
//  - institution-service : types d'institution, formes juridiques
// Chaque page = une configuration de CrudPageComponent.
// ============================================================
import { Component } from '@angular/core';
import { CrudPageComponent } from '../../shared/components/crud/crud-page.component';
import { ConfigCrud, Ligne } from '../../shared/components/crud/crud.models';

const CHEMIN = ['Administration', 'Référentiels'];
const nom = (x: Ligne) => String(x['name'] ?? '');
const codeNom = (x: Ligne) => `${x['code']} — ${x['name']}`;
const TEMPLATE = '<app-crud-page [config]="config" />';

// -------------------- geo-service --------------------

@Component({ selector: 'app-versions-geo', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class VersionsGeoPage {
  config: ConfigCrud = {
    titre: 'Versions géographiques',
    sousTitre: 'Découpages administratifs successifs (ex. découpage 2023).',
    chemin: CHEMIN,
    url: '/geo-versions',
    nomElement: 'une version',
    boutonAjouter: 'Nouvelle version',
    colonnes: [{ cle: 'name', titre: 'Nom' }],
    champs: [{ cle: 'name', libelle: 'Nom', type: 'texte', requis: true, max: 50, placeholder: 'Ex. Découpage 2023', large: true }],
  };
}

@Component({ selector: 'app-provinces-geo', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class ProvincesPage {
  config: ConfigCrud = {
    titre: 'Provinces',
    chemin: CHEMIN,
    url: '/provinces',
    nomElement: 'une province',
    boutonAjouter: 'Nouvelle province',
    colonnes: [
      { cle: 'name', titre: 'Province' },
      { cle: 'versionId', titre: 'Version' },
    ],
    filtres: [{ cle: 'versionId', libelle: 'Version', champ: 'versionId' }],
    champs: [
      { cle: 'name', libelle: 'Nom de la province', type: 'texte', requis: true, max: 255 },
      { cle: 'versionId', libelle: 'Version géographique', type: 'liste', requis: true, options: { url: '/geo-versions', libelle: nom } },
    ],
  };
}

@Component({ selector: 'app-communes-geo', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class CommunesPage {
  config: ConfigCrud = {
    titre: 'Communes',
    chemin: CHEMIN,
    url: '/communes',
    nomElement: 'une commune',
    boutonAjouter: 'Nouvelle commune',
    colonnes: [
      { cle: 'name', titre: 'Commune' },
      { cle: 'provinceId', titre: 'Province' },
    ],
    filtres: [{ cle: 'provinceId', libelle: 'Province', champ: 'provinceId' }],
    champs: [
      { cle: 'name', libelle: 'Nom de la commune', type: 'texte', requis: true, max: 255 },
      { cle: 'provinceId', libelle: 'Province', type: 'liste', requis: true, options: { url: '/provinces', libelle: nom } },
    ],
  };
}

@Component({ selector: 'app-zones-geo', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class ZonesPage {
  config: ConfigCrud = {
    titre: 'Zones',
    chemin: CHEMIN,
    url: '/zones',
    nomElement: 'une zone',
    boutonAjouter: 'Nouvelle zone',
    colonnes: [
      { cle: 'name', titre: 'Zone' },
      { cle: 'communeId', titre: 'Commune' },
    ],
    filtres: [{ cle: 'communeId', libelle: 'Commune', champ: 'communeId' }],
    champs: [
      { cle: 'name', libelle: 'Nom de la zone', type: 'texte', requis: true, max: 255 },
      { cle: 'communeId', libelle: 'Commune', type: 'liste', requis: true, options: { url: '/communes', libelle: nom } },
    ],
  };
}

@Component({ selector: 'app-collines-geo', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class CollinesPage {
  config: ConfigCrud = {
    titre: 'Collines et quartiers',
    chemin: CHEMIN,
    url: '/collines',
    nomElement: 'une colline',
    boutonAjouter: 'Nouvelle colline',
    colonnes: [
      { cle: 'name', titre: 'Colline / quartier' },
      { cle: 'zoneId', titre: 'Zone' },
      { cle: 'quarter', titre: 'Type', valeur: (l) => (l['quarter'] ? 'Quartier' : 'Colline') },
    ],
    filtres: [
      { cle: 'zoneId', libelle: 'Zone', champ: 'zoneId' },
      { cle: 'quarter', libelle: 'Type', options: [{ valeur: true, libelle: 'Quartier' }, { valeur: false, libelle: 'Colline' }] },
    ],
    champs: [
      { cle: 'name', libelle: 'Nom', type: 'texte', requis: true, max: 255 },
      { cle: 'zoneId', libelle: 'Zone', type: 'liste', requis: true, options: { url: '/zones', libelle: nom } },
      { cle: 'quarter', libelle: "C'est un quartier (zone urbaine)", type: 'case' },
    ],
  };
}

@Component({ selector: 'app-antennes-geo', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class AntennesPage {
  config: ConfigCrud = {
    titre: 'Antennes',
    sousTitre: "Antennes provinciales de l'OBM.",
    chemin: CHEMIN,
    url: '/antennas',
    nomElement: 'une antenne',
    boutonAjouter: 'Nouvelle antenne',
    colonnes: [
      { cle: 'name', titre: 'Antenne' },
      { cle: 'provinceId', titre: 'Province' },
    ],
    filtres: [{ cle: 'provinceId', libelle: 'Province', champ: 'provinceId' }],
    champs: [
      { cle: 'name', libelle: "Nom de l'antenne", type: 'texte', requis: true, max: 255 },
      { cle: 'provinceId', libelle: 'Province', type: 'liste', requis: true, options: { url: '/provinces', libelle: nom } },
    ],
  };
}

// -------------------- institution-service --------------------

@Component({ selector: 'app-types-institution', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class TypesInstitutionPage {
  config: ConfigCrud = {
    titre: "Types d'institution",
    sousTitre: 'Ex. MINISTERE, ADMINISTRATION, SOCIETE_MINIERE, COMPTOIR.',
    chemin: CHEMIN,
    url: '/institution-types',
    nomElement: "un type d'institution",
    boutonAjouter: 'Nouveau type',
    colonnes: [
      { cle: 'code', titre: 'Code' },
      { cle: 'name', titre: 'Nom' },
    ],
    champs: [
      { cle: 'code', libelle: 'Code', type: 'texte', requis: true, max: 50, placeholder: 'Ex. SOCIETE_MINIERE', aide: 'En majuscules, sans espace.' },
      { cle: 'name', libelle: 'Nom', type: 'texte', requis: true, max: 255, placeholder: 'Ex. Société minière' },
    ],
  };
}

@Component({ selector: 'app-formes-juridiques', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class FormesJuridiquesPage {
  config: ConfigCrud = {
    titre: 'Formes juridiques',
    sousTitre: 'Ex. SA, SPRL, SU, COOP (coopérative).',
    chemin: CHEMIN,
    url: '/legal-forms',
    nomElement: 'une forme juridique',
    boutonAjouter: 'Nouvelle forme juridique',
    champActif: 'active',
    colonnes: [
      { cle: 'code', titre: 'Code' },
      { cle: 'name', titre: 'Nom' },
      { cle: 'active', titre: 'État', valeur: (l) => (l['active'] ? 'Actif' : 'Inactif') },
    ],
    champs: [
      { cle: 'code', libelle: 'Code', type: 'texte', requis: true, max: 50, placeholder: 'Ex. SPRL' },
      { cle: 'name', libelle: 'Nom', type: 'texte', requis: true, max: 255, placeholder: 'Ex. Société de personnes à responsabilité limitée' },
      { cle: 'active', libelle: 'Active', type: 'case', defaut: true },
    ],
  };
}

/** Utilisé par les autres pages : « CODE — Nom » */
export { codeNom };
