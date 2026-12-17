// ============================================================
// crud.models.ts : description d'une page « liste + formulaire ».
// Une page = un objet ConfigCrud (colonnes, champs, URL de l'API).
// ============================================================
import { ApiService } from '../../../core/services/api.service';
import { Colonne } from '../ui/data-table/data-table.component';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Ligne = Record<string, any>;
export type Valeurs = Record<string, any>;

/** Liste déroulante alimentée par l'API */
export interface SourceOptions {
  url: string;
  libelle: (x: Ligne) => string;
  /** Valeur enregistrée (par défaut : x.id) */
  valeur?: (x: Ligne) => unknown;
  /** Ne garder que certaines options */
  filtre?: (x: Ligne) => boolean;
}

export interface ChampFormulaire {
  cle: string;
  libelle: string;
  /**
   * texte / email / tel / nombre / date / zone (texte long) / case (oui-non) / liste (déroulante)
   * localisation : latitude, longitude, altitude, superficie -> enregistrée dans geo-service (/locations),
   *                « cle » reçoit alors l'id de la localisation.
   */
  type: 'texte' | 'email' | 'tel' | 'nombre' | 'date' | 'zone' | 'case' | 'liste' | 'localisation';
  requis?: boolean;
  max?: number;
  options?: SourceOptions;
  aide?: string;
  placeholder?: string;
  defaut?: unknown;
  /** Occupe toute la largeur du formulaire */
  large?: boolean;
  /** Titre de section affiché avant ce champ */
  section?: string;
  /** Non modifiable après la création */
  verrouilleEnModification?: boolean;
}

/** Filtre affiché au-dessus du tableau (liste déroulante) */
export interface FiltreCrud {
  cle: string;
  libelle: string;
  /** Champ du formulaire dont on reprend les options */
  champ?: string;
  /** Ou options fixes */
  options?: { valeur: unknown; libelle: string }[];
}

/** Liste liée affichée depuis une ligne (ex. actionnaires d'une société) */
export interface SousListe {
  titre: string;
  icone: string;
  config: (parent: Ligne) => ConfigCrud;
}

export interface ConfigCrud {
  titre: string;
  sousTitre?: string;
  chemin?: string[];
  /** URL de la ressource, ex. '/legal-forms' */
  url: string;
  /** « une forme juridique » : utilisé dans les messages */
  nomElement: string;
  boutonAjouter?: string | false;
  colonnes: Colonne<Ligne>[];
  champs: ChampFormulaire[];
  filtres?: FiltreCrud[];
  /** Ne garder que certaines lignes */
  filtreLignes?: (l: Ligne) => boolean;
  identifiant?: (l: Ligne) => number;
  /** Champ booléen : ajoute le bouton Activer / Désactiver */
  champActif?: string;
  /** Valeurs du formulaire en modification (par défaut : la ligne) */
  versFormulaire?: (l: Ligne, api: ApiService) => Promise<Valeurs> | Valeurs;
  /** Enregistrement personnalisé (plusieurs appels API...) */
  enregistrer?: (valeurs: Valeurs, existant: Ligne | null, api: ApiService) => Promise<void>;
  /** Suppression personnalisée */
  supprimer?: (l: Ligne, api: ApiService) => Promise<void>;
  /** Texte de la confirmation de suppression */
  libelleLigne?: (l: Ligne) => string;
  sousListes?: SousListe[];
  texteVide?: string;
}
