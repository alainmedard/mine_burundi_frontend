export interface MateriauNonTraiter {
  id: number;
  typeMateriau: string;
  siteMiniere: number;
  societeId: number;
  userId: number;
  quantite: number;
  uniteMesure: string | null;
  dateExtraction: string;
  dateCreation: string | null;
  dateModification: string | null;
  status: string;
  siteDestination: number | null;
  societeDestination: number | null;
}

export interface MateriauNonTraiterEnvoi {
  typeMateriau: string;
  siteMiniere: number;
  societeId: number;
  userId: number;
  quantite: number;
  uniteMesure: string | null;
  dateExtraction: string;
  status: string;
  siteDestination: number | null;
  societeDestination: number | null;
}