// ============================================================
// stock-non-traite.model.ts : la FORME des données.
// Les noms des champs sont ceux des DTO Java
// (StockNonTraiteResponse / StockNonTraiteRequest).
// ============================================================

// Ce que l'API RENVOIE (GET, et réponse du POST/PUT)
export interface StockNonTraite {
  id: number;
  comptoirId: number | null;
  provenanceSiteId: number | null;
  numeroSerie: string | null;
  numeroTag: string | null;
  serieTag: string | null;
  provenanceSocieteId: number | null;
  materiauId: number | null;
  quantite: number;
  uniteMesure: string | null;
  numeroLot: string | null;
  dateReception: string; // "2026-11-23" : une date arrive en texte
  nombreTagsReel: number | null;
  status: string | null;
  qualite: string | null;
  prixAchat: number | null;
  devise: string | null;
  observations: string | null;
  createdAt: string;
  updatedAt: string | null;
  createdBy: number;
  extraitOriginalId: number | null;
  updatedBy: number | null;
}

// Ce qu'on ENVOIE (POST, PUT) : sans id ni dates automatiques
export interface StockNonTraiteEnvoi {
  comptoirId: number | null;
  provenanceSiteId: number | null;
  numeroSerie: string | null;
  numeroTag: string | null;
  serieTag: string | null;
  provenanceSocieteId: number | null;
  materiauId: number | null;
  quantite: number;
  uniteMesure: string | null;
  numeroLot: string | null;
  dateReception: string;
  nombreTagsReel: number | null;
  status: string | null;
  qualite: string | null;
  prixAchat: number | null;
  devise: string | null;
  observations: string | null;
  createdBy: number;
  extraitOriginalId: number | null;
}
