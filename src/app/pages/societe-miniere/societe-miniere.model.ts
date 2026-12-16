export interface SocieteMiniere {
  id: number;
  nom: string;
  provinceId: number | null;
  communeId: number | null;
  quartierId: number | null;
  contactTel: string | null;
  contactEmail: string | null;
  statutLegal: string | null;
  type: string | null;
  dateCreation: string;
  dateModification: string;
}

export interface SocieteMiniereEnvoi {
  nom: string;
  provinceId: number | null;
  communeId: number | null;
  quartierId: number | null;
  contactTel: string | null;
  contactEmail: string | null;
  statutLegal: string | null;
  type: string | null;
}