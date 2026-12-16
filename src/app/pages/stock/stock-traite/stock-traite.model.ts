// ============================================================
// stock-traite.model.ts : la FORME des données.
// Les noms des champs sont ceux de l'entité Java (pas ceux des colonnes SQL).
// ============================================================

// Ce que l'API RENVOIE (GET, et réponse du POST/PUT)
export interface StockTraite {
  id: number;
  stockTraiteSiteId: number;
  comptoirId: number;
  siteMinierId: number;
  materiauId: number | null; // facultatif dans l'entité
  typeMateriauTraite: string | null;
  quantiteAvantTraitement: number;
  quantiteApresTraitement: number;
  dechetsTraitement: number;
  uniteMesure: string;
  teneur: number | null;
  dateTraitement: string; // "2026-11-23" : une date arrive en texte
  observations: string | null;
  status: string | null;
  createdBy: number;
  createdAt: string;
  updatedBy: number | null;
  updatedAt: string | null;
}

// Ce qu'on ENVOIE (POST, PUT) : sans id ni dates automatiques
export interface StockTraiteEnvoi {
  stockTraiteSiteId: number;
  comptoirId: number;
  siteMinierId: number;
  materiauId: number | null;
  typeMateriauTraite: string | null;
  quantiteAvantTraitement: number;
  quantiteApresTraitement: number;
  dechetsTraitement: number;
  uniteMesure: string;
  teneur: number | null;
  dateTraitement: string;
  observations: string | null;
  status: string | null;
  createdBy: number;
  updatedBy: number | null;
}