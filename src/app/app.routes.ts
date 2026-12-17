// ============================================================
// app.routes.ts
// Les routes des pages du menu sont créées automatiquement à
// partir de core/navigation/navigation.ts.
//  - Page développée : ajoute-la dans PAGES_IMPLEMENTEES.
//  - Sinon : la page « En construction » s'affiche.
// ============================================================
import { Type } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard, guestGuard, permissionGuard } from './core/auth/auth.guard';
import { pagesNavigation, permissionDe } from './core/navigation/navigation';
import { AppLayoutComponent } from './layout/shell/app-layout/app-layout.component';

type Chargeur = () => Promise<Type<unknown>>;

const institutions = () => import('./pages/institutions/institutions.pages');
const comptoirs = () => import('./pages/comptoirs/comptoirs.pages');
const referentiels = () => import('./pages/referentiels/referentiels.pages');

/** route du menu -> composant (chargé à la demande) */
const PAGES_IMPLEMENTEES: Record<string, Chargeur> = {
  'tableau-de-bord': () => import('./pages/tableau-de-bord/tableau-de-bord.component').then((m) => m.TableauDeBordComponent),
  // Sites miniers
  'sites/enregistrement': () => import('./pages/site-miniere/site-miniere.component').then((m) => m.SiteMiniereComponent),
  // Exploitation
  'exploitation/non-traites': () => import('./pages/materiaux/materiaux-non-traite/materiaux-non-traite.component').then((m) => m.MateriauxNonTraiteComponent),
  'exploitation/traites': () => import('./pages/materiaux/materiauxtraite/materiauxtraite.component').then((m) => m.MateriauxComponent),
  // Stocks
  'stocks/traites': () => import('./pages/stock/stock-traite/stock-traite.component').then((m) => m.StockTraiteComponent),
  'stocks/non-traites': () => import('./pages/stock/stock-non-traite/stock-non-traite.component').then((m) => m.StockNonTraiteComponent),
  // Administration
  'administration/utilisateurs': () => import('./pages/utilisateurs/utilisateurs.component').then((m) => m.UtilisateursComponent),
  'administration/roles': () => import('./pages/roles/roles.component').then((m) => m.RolesComponent),
  'administration/permissions': () => import('./pages/permissions/permissions.component').then((m) => m.PermissionsComponent),
  // Institutions (institution-service)
  'institutions/liste': () => institutions().then((m) => m.InstitutionsPage),
  'institutions/ministere': () => institutions().then((m) => m.AdministrationsPage),
  'institutions/societes': () => institutions().then((m) => m.SocietesPage),
  'institutions/comptoire': () => institutions().then((m) => m.ComptoirsAgreesPage),
  // Comptoirs (institution-service)
  'comptoirs/demandes-permis': () => comptoirs().then((m) => m.DemandesPermisPage),
  'comptoirs/extensions': () => comptoirs().then((m) => m.ExtensionsPage),
  'comptoirs/agences': () => comptoirs().then((m) => m.AgencesPage),
  'comptoirs/gerants': () => comptoirs().then((m) => m.GerantsPage),
  // Référentiels (geo-service + institution-service)
  'referentiels/provinces': () => referentiels().then((m) => m.ProvincesPage),
  'referentiels/communes': () => referentiels().then((m) => m.CommunesPage),
  'referentiels/zones': () => referentiels().then((m) => m.ZonesPage),
  'referentiels/collines': () => referentiels().then((m) => m.CollinesPage),
  'referentiels/antennes': () => referentiels().then((m) => m.AntennesPage),
  'referentiels/versions': () => referentiels().then((m) => m.VersionsGeoPage),
  'referentiels/TypesInstitution': () => referentiels().then((m) => m.TypesInstitutionPage),
  'referentiels/FormesJuridiques': () => referentiels().then((m) => m.FormesJuridiquesPage),
};

const enConstruction: Chargeur = () =>
  import('./pages/en-construction/en-construction.component').then((m) => m.EnConstructionComponent);

const routesDuMenu: Routes = pagesNavigation().map((page) => ({
  path: page.route,
  title: page.titre,
  loadComponent: PAGES_IMPLEMENTEES[page.route] ?? enConstruction,
  canActivate: [permissionGuard],
  data: { permission: permissionDe(page.id), nav: page },
}));

const erreur: Chargeur = () => import('./pages/erreurs/erreur.component').then((m) => m.ErreurComponent);

export const routes: Routes = [
  // --- Application (connexion obligatoire) ---
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tableau-de-bord' },
      ...routesDuMenu,
      {
        path: 'profil',
        title: 'Mon profil',
        loadComponent: () => import('./pages/profil/profil.component').then((m) => m.ProfilComponent),
      },
    ],
  },

  // --- Authentification ---
  {
    path: 'connexion',
    title: 'Connexion',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/connexion/connexion.component').then((m) => m.ConnexionComponent),
  },
  {
    path: 'mot-de-passe-oublie',
    title: 'Mot de passe oublié',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/mot-de-passe-oublie/mot-de-passe-oublie.component').then((m) => m.MotDePasseOublieComponent),
  },

  // --- Erreurs ---
  { path: 'acces-refuse', title: 'Accès refusé', loadComponent: erreur, data: { code: 403 } },
  { path: 'erreur', title: 'Erreur', loadComponent: erreur, data: { code: 500 } },
  { path: '**', title: 'Page introuvable', loadComponent: erreur, data: { code: 404 } },
];
