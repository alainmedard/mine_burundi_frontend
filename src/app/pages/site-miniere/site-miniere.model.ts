export interface SiteMinier {
  id: number;
  codeSite: string;
  nomSite: string;
  provinceId: number | null;
  communeId: number | null;
  quartierId: number | null;
  latitude: number | null;
  longitude: number | null;
  superficie: number | null;
  statutSite: string;
  dateDebut: string | null;
  dateFin: string | null;
  description: string | null;
  dateCreation: string;
  dateModification: string;
}

export interface SiteMinierEnvoi {
  codeSite: string;
  nomSite: string;
  provinceId: number | null;
  communeId: number | null;
  quartierId: number | null;
  latitude: number | null;
  longitude: number | null;
  superficie: number | null;
  statutSite: string;
  dateDebut: string | null;
  dateFin: string | null;
  description: string | null;
}