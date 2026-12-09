import type { Platform } from "./platform.type";

export type { Platform };

export interface Connection {
  id: string;
  platform: { key: string; name: string };
  platformAccountName: string | null;
  accountType: "PROFILE" | "PAGE" | "ORGANIZATION";
  status: "ACTIVE" | "EXPIRING" | "EXPIRED" | "REVOKED" | "ERROR";
  effectiveStatus: "ACTIVE" | "EXPIRING" | "EXPIRED" | "REVOKED" | "ERROR";
  expiresAt: string | null;
  daysLeft: number | null;
  grantedScopes: string[];
  lastCheckedAt: string | null;
  lastErrorCode: string | null;
  isDefault: boolean;
  isPublishable: boolean;
  createdAt: string;
}

export interface ConnectionAuthUrl {
  authUrl: string;
}

export interface FacebookPage {
  id: string;
  name: string;
  category?: string | null;
}

export type ConnectionCallbackResult =
  | { kind: "connected"; connection: Connection }
  | { kind: "select-page"; pages: FacebookPage[] }
  | { kind: "no-pages" };

export interface ConnectedPlatformKey {
  key: string;
  name: string;
  status: Connection["effectiveStatus"];
  accountName: string | null;
}
