export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  email: string | null;
  cni: string;
  telephone: string;
  departement: string | null;
  province: string | null;
  role: number | null;
  statut: string;
  dateCreation: string;
  dernierLogin: string | null;
}

export interface UtilisateurEnvoi {
  nom: string;
  prenom: string;
  email: string | null;
  cni: string;
  telephone: string;
  departement: string | null;
  province: string | null;
  role: number | null;
  statut: string;
  password?: string;
}