// ============================================================
// navigation.ts : LA source unique du menu.
// Elle sert au menu latéral, à la recherche (Ctrl+K)
// et à la création automatique des routes (app.routes.ts).
//
// Pour ajouter une page : ajoute une entrée ici, puis branche
// son composant dans PAGES_IMPLEMENTEES (app.routes.ts).
// Sans composant, la page affiche « En construction ».
// ============================================================
import { NomIcone } from './icones';

export interface NavItem {
  /** Identifiant unique, sert aussi de code de permission : `${id}.voir` */
  id: string;
  titre: string;
  /** Chemin sans « / » au début. Absent pour un groupe. */
  route?: string;
  icone?: NomIcone;
  /** Courte description (page « en construction » et recherche) */
  description?: string;
  /** Fonctionnalités prévues (affichées sur la page « en construction ») */
  prevu?: string[];
  /** Mots supplémentaires pour la recherche */
  motsCles?: string[];
  enfants?: NavItem[];
}

export interface NavSection {
  titre: string;
  items: NavItem[];
}

export const NAVIGATION: NavSection[] = [
  {
    titre: 'Général',
    items: [
      {
        id: 'tableau-de-bord',
        titre: 'Tableau de bord',
        route: 'tableau-de-bord',
        icone: 'tableauDeBord',
        motsCles: ['accueil', 'dashboard'],
      },
      {
        id: 'statistiques',
        titre: 'Statistiques',
        route: 'statistiques',
        icone: 'statistiques',
        description: 'Indicateurs consolidés du secteur minier.',
        prevu: ['Production par province et par minerai', 'Exportations et recettes', 'Export des rapports (PDF, Excel)'],
      },
    ],
  },
  {
    titre: 'Opérations',
    items: [
      {
        id: 'recherche',
        titre: 'Recherche',
        icone: 'pioche',
        enfants: [
          { id: 'recherche.demandes', titre: 'Demandes de périmètres', route: 'recherche/demandes', description: 'Demandes de permis de recherche sur un périmètre.', prevu: ['Dépôt de la demande et des pièces', 'Suivi des étapes et décisions'] },
          { id: 'recherche.resultats', titre: 'Résultats de recherche', route: 'recherche/resultats', description: 'Résultats déposés par les titulaires de permis.' },
          { id: 'recherche.renouvellements', titre: 'Renouvellement de permis', route: 'recherche/renouvellements', description: 'Demandes de renouvellement des permis de recherche.' },
          { id: 'recherche.clotures', titre: 'Clôture de recherche', route: 'recherche/clotures', description: 'Clôture des permis de recherche.' },
        ],
      },
      {
        id: 'laboratoire',
        titre: 'Laboratoire',
        icone: 'laboratoire',
        enfants: [
          { id: 'laboratoire.receptions', titre: 'Réception des échantillons', route: 'laboratoire/receptions', description: 'Réception des échantillons avec paiement.', prevu: ['Enregistrement du client et des échantillons', 'Pro forma et paiement'] },
          { id: 'laboratoire.preparation-mecanique', titre: 'Préparation mécanique', route: 'laboratoire/preparation-mecanique' },
          { id: 'laboratoire.preparation-analytique', titre: 'Préparation analytique', route: 'laboratoire/preparation-analytique' },
          { id: 'laboratoire.analyses', titre: 'Analyses', route: 'laboratoire/analyses' },
          { id: 'laboratoire.resultats', titre: 'Résultats du laboratoire', route: 'laboratoire/resultats', motsCles: ['bulletin', 'certificat'] },
        ],
      },
      {
        id: 'sites',
        titre: 'Sites miniers',
        icone: 'site',
        enfants: [
          { id: 'sites.enregistrement', titre: 'Enregistrement des sites', route: 'sites/enregistrement', motsCles: ['site minier'] },
          { id: 'sites.renouvellements', titre: 'Renouvellement des sites', route: 'sites/renouvellements' },
          { id: 'sites.inspections', titre: 'Inspections minières', route: 'sites/inspections', description: 'Inspections des sites : production, travailleurs, sécurité, environnement.' },
          { id: 'sites.remises', titre: 'Remise de site', route: 'sites/remises' },
        ],
      },
      {
        id: 'minerais',
        titre: 'Minerais',
        icone: 'minerai',
        enfants: [
          { id: 'minerais.categories', titre: 'Catégories', route: 'minerais/categories' },
          { id: 'minerais.types', titre: 'Types de minerais', route: 'minerais/types' },
          { id: 'minerais.liste', titre: 'Minerais', route: 'minerais/liste', motsCles: ['coltan', 'or', 'cassitérite', 'wolframite'] },
        ],
      },
      {
        id: 'cadastre',
        titre: 'Cadastre',
        icone: 'carte',
        enfants: [
          { id: 'cadastre.carte', titre: 'Carte', route: 'cadastre/carte', description: 'Carte des périmètres, permis et sites miniers.', prevu: ['Affichage des périmètres sur la carte', 'Recherche par coordonnées'] },
        ],
      },
      {
        id: 'exploitation',
        titre: 'Exploitation',
        icone: 'exploitation',
        enfants: [
          { id: 'exploitation.non-traites', titre: 'Minerais extraits non traités', route: 'exploitation/non-traites' },
          { id: 'exploitation.traites', titre: 'Minerais extraits traités', route: 'exploitation/traites' },
          { id: 'exploitation.etiquetage', titre: 'Étiquetage', route: 'exploitation/etiquetage', motsCles: ['tag'] },
          { id: 'exploitation.desetiquetage', titre: 'Désétiquetage', route: 'exploitation/desetiquetage', motsCles: ['tag'] },
          { id: 'exploitation.lots', titre: 'Minerais traités par lot', route: 'exploitation/lots' },
          { id: 'exploitation.pret-export', titre: "Prêts à l'exportation", route: 'exploitation/pret-export' },
        ],
      },
      {
        id: 'stocks',
        titre: 'Stocks',
        icone: 'stock',
        enfants: [
          { id: 'stocks.traites', titre: 'Stocks traités', route: 'stocks/traites' },
          { id: 'stocks.non-traites', titre: 'Stocks non traités', route: 'stocks/non-traites' },
          { id: 'stocks.mouvements', titre: 'Entrées / sorties', route: 'stocks/mouvements', description: 'Mouvements de stock entre sites et comptoirs.' },
          { id: 'stocks.inventaires', titre: 'Inventaires', route: 'stocks/inventaires' },
        ],
      },
      {
        id: 'comptoirs',
        titre: 'Comptoirs',
        icone: 'comptoir',
        enfants: [
          { id: 'comptoirs.demandes-permis', titre: 'Demandes de permis', route: 'comptoirs/demandes-permis' },
          { id: 'comptoirs.extensions', titre: 'Extensions de comptoirs', route: 'comptoirs/extensions' },
          { id: 'comptoirs.agences', titre: 'Agences', route: 'comptoirs/agences', motsCles: ["point d'achat"] },
          { id: 'comptoirs.gerants', titre: 'Gérants', route: 'comptoirs/gerants', motsCles: ['manager', 'responsable'] },
        ],
      },
      {
        id: 'exports',
        titre: 'Exports et ventes',
        icone: 'export',
        enfants: [
          { id: 'exports.enfutage', titre: 'Enfûtage', route: 'exports/enfutage' },
          { id: 'exports.certificats', titre: "Certificats d'exportation", route: 'exports/certificats' },
        ],
      },
      {
        id: 'recouvrement',
        titre: 'Recouvrement',
        route: 'recouvrement',
        icone: 'argent',
        description: 'Suivi des paiements : taxes, redevances, services du laboratoire.',
        motsCles: ['paiement', 'impôt', 'taxe'],
      },
    ],
  },
  {
    titre: 'Administration',
    items: [
      {
        id: 'acces',
        titre: 'Utilisateurs et accès',
        icone: 'utilisateurs',
        enfants: [
          { id: 'administration.utilisateurs', titre: 'Utilisateurs', route: 'administration/utilisateurs', motsCles: ['compte'] },
          { id: 'administration.roles', titre: 'Rôles', route: 'administration/roles' },
          { id: 'administration.permissions', titre: 'Permissions', route: 'administration/permissions', motsCles: ['autorisation'] },
        ],
      },
      {
        id: 'institutions',
        titre: 'Institutions',
        icone: 'institution',
        enfants: [
          { id: 'institutions.liste', titre: "Vue d'ensemble", route: 'institutions/liste', description: 'OMB, sociétés, coopératives, comptoirs...', motsCles: ['coopérative'] },
          { id: 'institutions.ministere', titre: 'Ministères & administrations', route: 'institutions/ministere', motsCles: ['ministere'] },

          { id: 'institutions.societes', titre: 'Sociétés minières', route: 'institutions/societes', motsCles: ['entreprise'] }, 
          { id: 'institutions.comptoirs', titre: 'Comptoirs agréés', route: 'institutions/comptoire', motsCles: ['comptoire'] },
        ],
      },
      {
        id: 'referentiels',
        titre: 'Référentiels',
        icone: 'globe',
        enfants: [
          { id: 'referentiels.provinces', titre: 'Provinces', route: 'referentiels/provinces' },
          { id: 'referentiels.communes', titre: 'Communes', route: 'referentiels/communes' },
          { id: 'referentiels.zones', titre: 'Zones', route: 'referentiels/zones' },
          { id: 'referentiels.collines', titre: 'Collines', route: 'referentiels/collines', motsCles: ['quartier'] },
          { id: 'referentiels.antennes', titre: 'Antennes', route: 'referentiels/antennes' },
          { id: 'referentiels.versions', titre: 'Versions géographiques', route: 'referentiels/versions', motsCles: ['découpage'] },
          { id: 'referentiels.ressources', titre: 'Ressources', route: 'referentiels/ressources' },
          { id: 'referentiels.TypesInstitution', titre: "Types d'institution", route: 'referentiels/TypesInstitution' },
          { id: 'referentiels.FormesJuridiques', titre: "Formes Juridiques", route: 'referentiels/FormesJuridiques' },
        ],
      },
    ],
  },
];

/** Toutes les pages (feuilles du menu), avec leur groupe parent */
export interface PageNav extends NavItem {
  route: string;
  parent?: NavItem;
  section: string;
}

export function pagesNavigation(): PageNav[] {
  const pages: PageNav[] = [];
  for (const section of NAVIGATION) {
    for (const item of section.items) {
      if (item.route) {
        pages.push({ ...item, route: item.route, section: section.titre });
      }
      for (const enfant of item.enfants ?? []) {
        if (enfant.route) {
          pages.push({ ...enfant, route: enfant.route, parent: item, section: section.titre, icone: enfant.icone ?? item.icone });
        }
      }
    }
  }
  return pages;
}

/** Code de permission pour voir une page */
export const permissionDe = (id: string) => `${id}.voir`;
