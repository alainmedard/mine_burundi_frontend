// ============================================================
// comptoirs.pages.ts : pages du menu Opérations > Comptoirs
// (institution-service : trading-agencies, trading-managers,
//  trading-requests + documents, extension-requests).
// ============================================================
import { Component } from '@angular/core';
import { CrudPageComponent } from '../../shared/components/crud/crud-page.component';
import { ConfigCrud, Ligne } from '../../shared/components/crud/crud.models';

const CHEMIN = ['Opérations', 'Comptoirs'];
const TEMPLATE = '<app-crud-page [config]="config" />';
const nom = (x: Ligne) => String(x['name'] ?? '');

/** Liste des comptoirs agréés : l'id d'un comptoir est l'id de son institution */
export const OPTIONS_COMPTOIRS = {
  url: '/trading-houses',
  valeur: (x: Ligne) => x['institutionId'],
  libelle: (x: Ligne) => `${x['institutionCode']} — ${x['institutionName']}`,
};

/** Agences : page complète, ou liste liée à un comptoir (tradingHouseId fourni) */
export function configAgences(comptoir?: Ligne): ConfigCrud {
  const id = comptoir?.['institutionId'];
  return {
    titre: comptoir ? `Agences — ${comptoir['institutionName']}` : 'Agences de comptoir',
    sousTitre: comptoir ? undefined : "Points d'achat rattachés à un comptoir agréé.",
    chemin: CHEMIN,
    url: '/trading-agencies',
    nomElement: 'une agence',
    boutonAjouter: 'Nouvelle agence',
    champActif: 'active',
    filtreLignes: id ? (l) => l['tradingHouseId'] === id : undefined,
    colonnes: [
      { cle: 'name', titre: 'Agence' },
      { cle: 'code', titre: 'Code' },
      { cle: 'tradingHouseId', titre: 'Comptoir' },
      { cle: 'collineId', titre: 'Colline' },
      { cle: 'telephone', titre: 'Téléphone' },
      { cle: 'active', titre: 'État', valeur: (l) => (l['active'] ? 'Actif' : 'Inactif') },
    ],
    filtres: id ? [] : [{ cle: 'tradingHouseId', libelle: 'Comptoir', champ: 'tradingHouseId' }],
    champs: [
      { cle: 'name', libelle: "Nom de l'agence", type: 'texte', requis: true, max: 150, section: 'Agence' },
      { cle: 'code', libelle: 'Code', type: 'texte', max: 50 },
      { cle: 'type', libelle: 'Type', type: 'texte', max: 50, defaut: 'comptoir' },
      { cle: 'tradingHouseId', libelle: 'Comptoir agréé', type: 'liste', requis: true, options: OPTIONS_COMPTOIRS, defaut: id ?? null, verrouilleEnModification: !!id },
      { cle: 'collineId', libelle: 'Colline', type: 'liste', requis: true, options: { url: '/collines', libelle: nom }, large: true },
      { cle: 'telephone', libelle: 'Téléphone', type: 'tel', max: 30, section: 'Contact' },
      { cle: 'email', libelle: 'E-mail', type: 'email', max: 150 },
      { cle: 'active', libelle: 'Active', type: 'case', defaut: true },
    ],
  };
}

@Component({ selector: 'app-agences-comptoir', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class AgencesPage {
  config = configAgences();
}

@Component({ selector: 'app-gerants-agence', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class GerantsPage {
  config: ConfigCrud = {
    titre: "Gérants d'agence",
    sousTitre: 'Utilisateurs responsables d’une agence de comptoir.',
    chemin: CHEMIN,
    url: '/trading-managers',
    nomElement: 'un gérant',
    boutonAjouter: 'Nouveau gérant',
    champActif: 'active',
    libelleLigne: (l) => `gérant n° ${l['managerUserId']} (${l['tradingAgencyName'] ?? ''})`,
    colonnes: [
      { cle: 'managerUserId', titre: 'Utilisateur', valeur: (l) => `n° ${l['managerUserId']}` },
      { cle: 'tradingAgencyId', titre: 'Agence', valeur: (l) => l['tradingAgencyName'] },
      { cle: 'datePriseFonction', titre: 'Prise de fonction', type: 'date' },
      { cle: 'active', titre: 'État', valeur: (l) => (l['active'] ? 'Actif' : 'Inactif') },
    ],
    filtres: [{ cle: 'tradingAgencyId', libelle: 'Agence', champ: 'tradingAgencyId' }],
    champs: [
      {
        cle: 'managerUserId', libelle: 'Utilisateur (identifiant)', type: 'nombre', requis: true,
        aide: "Numéro de l'utilisateur. Une liste déroulante le remplacera quand identity-service sera prêt.",
      },
      { cle: 'tradingAgencyId', libelle: 'Agence', type: 'liste', requis: true, options: { url: '/trading-agencies', libelle: nom } },
      { cle: 'datePriseFonction', libelle: 'Date de prise de fonction', type: 'date' },
      { cle: 'active', libelle: 'Actif', type: 'case', defaut: true },
    ],
  };
}

@Component({ selector: 'app-demandes-comptoir', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class DemandesPermisPage {
  config: ConfigCrud = {
    titre: 'Demandes de permis de comptoir',
    sousTitre: "Demandes d'ouverture de comptoir, avec leurs pièces jointes.",
    chemin: CHEMIN,
    url: '/trading-requests',
    nomElement: 'une demande',
    boutonAjouter: 'Nouvelle demande',
    libelleLigne: (l) => `demande n° ${l['id']}`,
    colonnes: [
      { cle: 'id', titre: 'N°', type: 'nombre' },
      { cle: 'collineId', titre: 'Colline' },
      { cle: 'locationId', titre: 'Localisation', valeur: (l) => (l['locationId'] ? `n° ${l['locationId']}` : '') },
      { cle: 'createdAt', titre: 'Déposée le', type: 'date' },
    ],
    filtres: [{ cle: 'collineId', libelle: 'Colline', champ: 'collineId' }],
    champs: [
      { cle: 'collineId', libelle: 'Colline', type: 'liste', requis: true, options: { url: '/collines', libelle: nom }, large: true },
      { cle: 'locationId', libelle: 'Localisation du comptoir', type: 'localisation', requis: true, section: 'Localisation', aide: 'Latitude et longitude obligatoires.' },
    ],
    sousListes: [
      {
        titre: 'Documents',
        icone: 'document',
        config: (d) => ({
          titre: `Documents — demande n° ${d['id']}`,
          url: `/trading-requests/${d['id']}/documents`,
          nomElement: 'un document',
          boutonAjouter: 'Ajouter un document',
          libelleLigne: (l) => l['object'] ?? l['file'] ?? `document n° ${l['id']}`,
          colonnes: [
            { cle: 'object', titre: 'Objet' },
            { cle: 'file', titre: 'Fichier' },
            { cle: 'createdAt', titre: 'Ajouté le', type: 'date' },
          ],
          champs: [
            { cle: 'object', libelle: 'Objet du document', type: 'zone' },
            { cle: 'file', libelle: 'Fichier', type: 'texte', max: 255, large: true, aide: "Nom ou chemin du fichier (l'envoi de fichiers n'existe pas encore côté backend)." },
          ],
        }),
      },
    ],
  };
}

@Component({ selector: 'app-extensions-comptoir', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class ExtensionsPage {
  config: ConfigCrud = {
    titre: 'Extensions de comptoirs',
    sousTitre: "Demandes d'extension présentées par un gérant d'agence.",
    chemin: CHEMIN,
    url: '/extension-requests',
    nomElement: "une demande d'extension",
    boutonAjouter: 'Nouvelle demande',
    libelleLigne: (l) => `demande n° ${l['id']}`,
    colonnes: [
      { cle: 'id', titre: 'N°', type: 'nombre' },
      { cle: 'tradingManagerId', titre: 'Gérant' },
      { cle: 'createdAt', titre: 'Déposée le', type: 'date' },
    ],
    champs: [
      {
        cle: 'tradingManagerId', libelle: "Gérant d'agence", type: 'liste', requis: true, large: true,
        options: { url: '/trading-managers', libelle: (x) => `${x['tradingAgencyName'] ?? 'Agence'} — utilisateur n° ${x['managerUserId']}` },
      },
    ],
  };
}
