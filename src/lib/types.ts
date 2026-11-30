export type PermissionSet = {
  CanView?: boolean;
  CanCreate?: boolean;
  CanEdit?: boolean;
  CanDelete?: boolean;
};

export type PermissionMap = Record<string, PermissionSet>;

export type MedStockUser = {
  UserID: number;
  Username: string;
  Role: string;
};

export type SessionData = {
  user: MedStockUser;
  permissions?: PermissionMap;
  csrfToken: string;
  idleTimeoutSeconds?: number;
};

export type DataRow = Record<string, unknown>;

export function rowsFromResponse<T extends DataRow = DataRow>(response: unknown): T[] {
  if (Array.isArray(response)) return response as T[];
  if (response && typeof response === "object" && Array.isArray((response as { data?: unknown }).data)) {
    return (response as { data: T[] }).data;
  }
  return [];
}

export function getText(value: unknown, fallback = ""): string {
  if (value === null || value === undefined) return fallback;
  return String(value);
}
