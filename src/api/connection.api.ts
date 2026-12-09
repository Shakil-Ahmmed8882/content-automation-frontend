import { getPlatforms } from "@/api/platform.api";
import apiClient from "@/lib/apiClient";
import type {
  Connection,
  ConnectionAuthUrl,
  ConnectionCallbackResult,
  FacebookPage,
} from "@/types/connection.type";

export { getPlatforms as listPlatforms };

export async function listConnections(signal?: AbortSignal) {
  return (await apiClient<Connection[]>("/connections", { signal })).data;
}

export async function startConnection(
  platform: string,
  options?: {
    reconnect?: boolean;
    reconnectId?: string;
    returnTo?: "connections" | "composer";
  },
) {
  const reconnect =
    options?.reconnectId ?? (options?.reconnect ? "true" : null);
  const query = new URLSearchParams();
  if (reconnect) query.set("reconnect", reconnect);
  if (options?.returnTo) query.set("returnTo", options.returnTo);
  const suffix = query.size ? `?${query.toString()}` : "";
  return (
    await apiClient<ConnectionAuthUrl>(
      `/connections/${encodeURIComponent(platform)}/connect${suffix}`,
    )
  ).data;
}

export async function completeConnectionCallback({
  platform,
  code,
  state,
}: {
  platform: string;
  code: string;
  state: string;
}) {
  return (
    await apiClient<ConnectionCallbackResult>(
      `/connections/${encodeURIComponent(platform)}/callback`,
      {
        query: { code, state },
        skipAuthRefresh: true,
        suppressSessionExpiry: true,
      },
    )
  ).data;
}

export async function listFacebookPages(signal?: AbortSignal) {
  return (
    await apiClient<FacebookPage[]>("/connections/facebook/pages", { signal })
  ).data;
}

export async function selectFacebookPage(pageId: string) {
  return (
    await apiClient<Connection>("/connections/facebook/select-page", {
      method: "POST",
      body: { pageId },
    })
  ).data;
}

export async function selectFacebookPages(pageIds: string[]) {
  return (
    await apiClient<Connection[]>("/connections/facebook/select-page", {
      method: "POST",
      body: { pageIds },
    })
  ).data;
}

export async function disconnectConnection(platform: string) {
  await apiClient<null>(`/connections/${encodeURIComponent(platform)}`, {
    method: "DELETE",
  });
}

export async function disconnectById(connectionId: string) {
  await apiClient<null>(`/connections/${encodeURIComponent(connectionId)}`, {
    method: "DELETE",
  });
}

export async function setDefaultConnection(connectionId: string) {
  return (
    await apiClient<Connection>(
      `/connections/${encodeURIComponent(connectionId)}`,
      {
        method: "PATCH",
        body: { isDefault: true },
      },
    )
  ).data;
}

export async function checkConnection(connectionId: string) {
  return (
    await apiClient<Connection>(
      `/connections/${encodeURIComponent(connectionId)}/check`,
      { method: "POST" },
    )
  ).data;
}
