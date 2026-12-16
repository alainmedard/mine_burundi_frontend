// ============================================================
// auth.models.ts : la forme de l'utilisateur connecté.
// Calquée sur les tables users, institutions, roles et permissions.
// ============================================================

export interface InstitutionResume {
  id: number;
  code: string;
  nom: string;
  /** Type d'institution : OMB, société, coopérative, comptoir... */
  type: string;
}

export interface UtilisateurConnecte {
  id: number;
  fullname: string;
  username: string;
  email: string | null;
  phoneNo: string | null;
  cni: string | null;
  institution: InstitutionResume;
  /** Codes des rôles (roles.code_role) */
  roles: string[];
  /** Codes des permissions (permissions.code_permission). '*' = toutes. */
  permissions: string[];
}

/** Réponse attendue de POST /auth/login */
export interface ReponseConnexion {
  accessToken: string;
  refreshToken?: string;
  user: UtilisateurConnecte;
}
