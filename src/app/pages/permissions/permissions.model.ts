export interface Permission {
  id: number;
  module: string;
  action: string;
  description: string | null;
}

export interface PermissionEnvoi {
  module: string;
  action: string;
  description: string | null;
}