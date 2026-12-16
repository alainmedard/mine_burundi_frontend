export interface Role {
  idRole: number;
  nomRole: string;
  permissions: string | null;
  dateEnregistrement: string | null;
}

export interface RoleEnvoi {
  nomRole: string;
  permissions: string | null;
}                                        