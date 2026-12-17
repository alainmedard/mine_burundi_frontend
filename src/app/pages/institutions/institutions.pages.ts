// ============================================================
// institutions.pages.ts : pages du menu Administration > Institutions
// (institution-service : institutions, companies + shareholders, trading-houses).
//
// Une société ou un comptoir = une institution + une fiche liée.
// Création en 2 temps : POST /institutions, puis POST /companies (ou /trading-houses).
// ============================================================
import { Component } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { CrudPageComponent } from '../../shared/components/crud/crud-page.component';
import { ChampFormulaire, ConfigCrud, Ligne, Valeurs } from '../../shared/components/crud/crud.models';
import { configAgences } from '../comptoirs/comptoirs.pages';

const CHEMIN = ['Administration', 'Institutions'];
const TEMPLATE = '<app-crud-page [config]="config" />';
const codeNom = (x: Ligne) => `${x['code']} — ${x['name']}`;

/** Types gérés par une page dédiée (Sociétés minières, Comptoirs agréés) */
const TYPE_SOCIETE = /SOCIETE/i;
const TYPE_COMPTOIR = /COMPTOIR/i;
const estTypeDedie = (code: unknown) => TYPE_SOCIETE.test(String(code ?? '')) || TYPE_COMPTOIR.test(String(code ?? ''));

const OPTIONS_TYPES = { url: '/institution-types', libelle: codeNom };
const OPTIONS_FORMES = { url: '/legal-forms', libelle: codeNom, filtre: (x: Ligne) => x['active'] !== false };

// ------------------------------------------------------------
// Institutions (toutes) et Ministères & administrations
// ------------------------------------------------------------

function configInstitutions(mode: 'toutes' | 'administrations'): ConfigCrud {
  const administrations = mode === 'administrations';
  return {
    titre: administrations ? 'Ministères et administrations' : "Vue d'ensemble des institutions",
    sousTitre: administrations
      ? 'Ministères, administrations et autres institutions publiques.'
      : 'Toutes les structures du secteur. Les sociétés et comptoirs se créent dans leur page.',
    chemin: CHEMIN,
    url: '/institutions',
    nomElement: 'une institution',
    boutonAjouter: administrations ? 'Nouvelle institution' : false,
    champActif: 'active',
    filtreLignes: administrations ? (l) => !estTypeDedie(l['institutionTypeCode']) : undefined,
    colonnes: [
      { cle: 'code', titre: 'Code' },
      { cle: 'name', titre: 'Nom' },
      { cle: 'institutionTypeId', titre: 'Type' },
      { cle: 'active', titre: 'État', valeur: (l) => (l['active'] ? 'Actif' : 'Inactif') },
      { cle: 'createdAt', titre: 'Créée le', type: 'date' },
    ],
    filtres: [
      { cle: 'institutionTypeId', libelle: 'Type', champ: 'institutionTypeId' },
      { cle: 'active', libelle: 'État', options: [{ valeur: true, libelle: 'Actif' }, { valeur: false, libelle: 'Inactif' }] },
    ],
    champs: [
      {
        cle: 'institutionTypeId', libelle: "Type d'institution", type: 'liste', requis: true, large: true,
        options: administrations ? { ...OPTIONS_TYPES, filtre: (x) => !estTypeDedie(x['code']) } : OPTIONS_TYPES,
      },
      { cle: 'code', libelle: 'Code', type: 'texte', requis: true, max: 50, placeholder: 'Ex. MINEAGRIE' },
      { cle: 'name', libelle: 'Nom', type: 'texte', requis: true, max: 255 },
      { cle: 'active', libelle: 'Active', type: 'case', defaut: true },
    ],
  };
}

@Component({ selector: 'app-institutions-toutes', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class InstitutionsPage {
  config = configInstitutions('toutes');
}

@Component({ selector: 'app-institutions-administrations', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class AdministrationsPage {
  config = configInstitutions('administrations');
}

// ------------------------------------------------------------
// Outils communs aux sociétés et aux comptoirs
// ------------------------------------------------------------

/** Champs de l'institution (code, nom, actif) en tête du formulaire */
const CHAMPS_INSTITUTION: ChampFormulaire[] = [
  { cle: 'code', libelle: 'Code', type: 'texte', requis: true, max: 50, section: 'Identité' },
  { cle: 'name', libelle: 'Raison sociale', type: 'texte', requis: true, max: 255 },
  { cle: 'legalFormId', libelle: 'Forme juridique', type: 'liste', requis: true, options: OPTIONS_FORMES, aide: 'Coopérative : choisir « COOP ».' },
  { cle: 'active', libelle: 'Active', type: 'case', defaut: true },
];

async function trouverType(api: ApiService, motif: RegExp, attendu: string): Promise<number> {
  const types = await api.liste<Ligne>('/institution-types');
  const type = types.find((t) => motif.test(String(t['code'])));
  if (!type) {
    throw new Error(`Créez d'abord le type d'institution « ${attendu} » (Référentiels > Types d'institution).`);
  }
  return type['id'];
}

/** Lit l'institution liée et fusionne ses champs avec la fiche (société / comptoir) */
async function versFormulaire(l: Ligne, api: ApiService): Promise<Valeurs> {
  const inst = await api.lire<Ligne>(`/institutions/${l['institutionId']}`);
  return { ...l, code: inst['code'], name: inst['name'], active: inst['active'] };
}

/** Enregistre l'institution puis la fiche liée (avec annulation si la 2e étape échoue) */
function enregistrerEnDeuxTemps(urlFiche: string, motif: RegExp, attendu: string, champsFiche: string[]) {
  return async (v: Valeurs, existant: Ligne | null, api: ApiService) => {
    const fiche = (institutionId: number) => ({
      institutionId,
      ...Object.fromEntries(champsFiche.map((c) => [c, v[c] ?? null])),
    });

    if (existant) {
      const id = existant['institutionId'];
      const inst = await api.lire<Ligne>(`/institutions/${id}`);
      await api.modifier(`/institutions/${id}`, { institutionTypeId: inst['institutionTypeId'], code: v['code'], name: v['name'], active: v['active'] });
      await api.modifier(`${urlFiche}/${id}`, fiche(id));
      return;
    }

    const typeId = await trouverType(api, motif, attendu);
    const inst = await api.creer<Ligne>('/institutions', { institutionTypeId: typeId, code: v['code'], name: v['name'], active: v['active'] });
    try {
      await api.creer(urlFiche, fiche(inst['id']));
    } catch (e) {
      await api.supprimer(`/institutions/${inst['id']}`).catch(() => undefined);
      throw e;
    }
  };
}

/** Supprime la fiche, puis l'institution */
function supprimerEnDeuxTemps(urlFiche: string) {
  return async (l: Ligne, api: ApiService) => {
    const id = l['institutionId'];
    await api.supprimer(`${urlFiche}/${id}`);
    try {
      await api.supprimer(`/institutions/${id}`);
    } catch (e) {
      throw new Error(`Fiche supprimée, mais l'institution n'a pas pu l'être : ${ApiService.lireErreur(e).message}`);
    }
  };
}

// ------------------------------------------------------------
// Sociétés minières (+ actionnaires)
// ------------------------------------------------------------

function configActionnaires(societe: Ligne): ConfigCrud {
  return {
    titre: `Actionnaires — ${societe['institutionName']}`,
    sousTitre: `Société ${societe['institutionCode']}`,
    url: `/companies/${societe['institutionId']}/shareholders`,
    nomElement: 'un actionnaire',
    boutonAjouter: 'Ajouter un actionnaire',
    colonnes: [
      { cle: 'name', titre: 'Nom' },
      { cle: 'phoneNo', titre: 'Téléphone' },
      { cle: 'email', titre: 'E-mail' },
      { cle: 'active', titre: 'État', valeur: (l) => (l['active'] ? 'Actif' : 'Inactif') },
      { cle: 'createdAt', titre: 'Ajouté le', type: 'date' },
    ],
    champs: [
      { cle: 'name', libelle: "Nom de l'actionnaire", type: 'texte', requis: true, max: 255, large: true },
      { cle: 'phoneNo', libelle: 'Téléphone', type: 'tel', max: 30, placeholder: '+257 ...' },
      { cle: 'email', libelle: 'E-mail', type: 'email', max: 150 },
    ],
  };
}

@Component({ selector: 'app-societes-minieres', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class SocietesPage {
  config: ConfigCrud = {
    titre: 'Sociétés minières',
    sousTitre: 'Sociétés minières, de carrière et coopératives.',
    chemin: CHEMIN,
    url: '/companies',
    nomElement: 'une société',
    boutonAjouter: 'Nouvelle société',
    identifiant: (l) => l['institutionId'],
    libelleLigne: (l) => l['institutionName'],
    colonnes: [
      { cle: 'institutionCode', titre: 'Code' },
      { cle: 'institutionName', titre: 'Raison sociale' },
      { cle: 'legalFormId', titre: 'Forme juridique' },
      { cle: 'rccmNumber', titre: 'RCCM' },
      { cle: 'nif', titre: 'NIF' },
      { cle: 'legalRepresentative', titre: 'Représentant légal' },
    ],
    filtres: [{ cle: 'legalFormId', libelle: 'Forme juridique', champ: 'legalFormId' }],
    champs: [
      ...CHAMPS_INSTITUTION,
      { cle: 'rccmNumber', libelle: 'N° RCCM', type: 'texte', max: 100, section: 'Enregistrement', aide: 'Registre du commerce (unique).' },
      { cle: 'nif', libelle: 'NIF', type: 'texte', max: 50, aide: "Numéro d'identification fiscale." },
      { cle: 'legalRepresentative', libelle: 'Représentant légal', type: 'texte', max: 255, large: true },
      { cle: 'locationId', libelle: 'Localisation', type: 'localisation', section: 'Localisation du siège', aide: 'Facultatif. Le polygone sera ajouté avec la carte du cadastre.' },
    ],
    versFormulaire,
    enregistrer: enregistrerEnDeuxTemps('/companies', TYPE_SOCIETE, 'SOCIETE_MINIERE', ['legalFormId', 'rccmNumber', 'nif', 'legalRepresentative', 'locationId']),
    supprimer: supprimerEnDeuxTemps('/companies'),
    sousListes: [{ titre: 'Actionnaires', icone: 'utilisateurs', config: configActionnaires }],
  };
}

// ------------------------------------------------------------
// Comptoirs agréés (+ agences)
// ------------------------------------------------------------

@Component({ selector: 'app-comptoirs-agrees', standalone: true, imports: [CrudPageComponent], template: TEMPLATE })
export class ComptoirsAgreesPage {
  config: ConfigCrud = {
    titre: 'Comptoirs agréés',
    sousTitre: "Comptoirs d'achat et d'exportation (registre).",
    chemin: CHEMIN,
    url: '/trading-houses',
    nomElement: 'un comptoir',
    boutonAjouter: 'Nouveau comptoir',
    identifiant: (l) => l['institutionId'],
    libelleLigne: (l) => l['institutionName'],
    colonnes: [
      { cle: 'institutionCode', titre: 'Code' },
      { cle: 'institutionName', titre: 'Raison sociale' },
      { cle: 'legalFormId', titre: 'Forme juridique' },
      { cle: 'locationId', titre: 'Localisation', valeur: (l) => (l['locationId'] ? `n° ${l['locationId']}` : '—') },
    ],
    filtres: [{ cle: 'legalFormId', libelle: 'Forme juridique', champ: 'legalFormId' }],
    champs: [
      ...CHAMPS_INSTITUTION,
      { cle: 'locationId', libelle: 'Localisation', type: 'localisation', section: 'Localisation', aide: 'Facultatif.' },
    ],
    versFormulaire,
    enregistrer: enregistrerEnDeuxTemps('/trading-houses', TYPE_COMPTOIR, 'COMPTOIR', ['legalFormId', 'locationId']),
    supprimer: supprimerEnDeuxTemps('/trading-houses'),
    sousListes: [{ titre: 'Agences', icone: 'comptoir', config: (c) => configAgences(c) }],
  };
}
