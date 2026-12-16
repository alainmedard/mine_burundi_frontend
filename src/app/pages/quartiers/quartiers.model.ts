import { Commune, Province } from '../commune/commune.model';

export interface Quartier {
  id: number;
  nom: string;
  province: Province | null;
  commune: Commune | null;
  dateEnregistrement: string;
  dateModification: string;
}

export interface QuartierEnvoi {
  nom: string;
  province: { id: number };
  commune: { id: number };
}