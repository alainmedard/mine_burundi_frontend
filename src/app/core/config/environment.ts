// ============================================================
// environment.ts : réglages globaux de l'application.
// ============================================================
export const environment = {
  /** Nom affiché dans le titre des onglets et l'interface */
  appName: 'OBM',
  appFullName: 'Système de gestion du secteur minier',

  /** Adresse de l'API Spring Boot */
  apiUrl: 'http://localhost:8080/api/v1',

  /**
   * 'demo' : pas encore de connexion côté backend. N'importe quel identifiant
   *          ouvre une session de démonstration avec toutes les permissions.
   * 'api'  : la connexion passe par POST {apiUrl}/auth/login (à créer dans Spring).
   */
  authMode: 'demo' as 'demo' | 'api',
};
