// ============================================================
// environment.ts : réglages globaux de l'application.
// ============================================================
export const environment = {
  /** Nom affiché dans le titre des onglets et l'interface */
  appName: 'OBM',
  appFullName: 'Système de gestion du secteur minier',

  /**
   * Adresse de l'API (backend sngmc). Chemin relatif : en développement,
   * proxy.conf.json envoie /api vers l'api-gateway (8080) et les
   * ressources géographiques vers geo-service (8084). Pas de souci de CORS.
   */
  apiUrl: '/api/v1',

  /**
   * 'demo' : pas encore de connexion côté backend. N'importe quel identifiant
   *          ouvre une session de démonstration avec toutes les permissions.
   * 'api'  : la connexion passe par POST {apiUrl}/auth/login (à créer dans Spring).
   */
  authMode: 'demo' as 'demo' | 'api',
};
