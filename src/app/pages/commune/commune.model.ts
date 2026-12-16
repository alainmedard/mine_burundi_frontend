export interface Province {
  id: number;
  nom?: string;
  chefLieu?: string;
  statut?: 'active' | 'inactive';
}

export interface Commune{
    id: number;
    nom: string;
    statut: 'active' | 'inactive';
    province: Province | null;

}