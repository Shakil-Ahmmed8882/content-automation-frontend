"use client";

import {
  type UseQueryResult,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  checkConnection,
  completeConnectionCallback,
  disconnectById,
  disconnectConnection,
  listConnections,
  listFacebookPages,
  selectFacebookPage,
  selectFacebookPages,
  setDefaultConnection,
  startConnection,
} from "@/api/connection.api";
import { getPlatforms } from "@/api/platform.api";
import type {
  ConnectedPlatformKey,
  Connection,
  FacebookPage,
} from "@/types/connection.type";
import type { Platform } from "@/types/platform.type";
import { useAuthCooldown } from "./auth.hook";

export const connectionQueryKey = ["connections"] as const;
export const platformQueryKey = ["platforms"] as const;
export const facebookPagesQueryKey = ["fb-pages"] as const;

export function useConnections(): UseQueryResult<Connection[]> {
  const cooldown = useAuthCooldown();
  return useQuery({
    queryKey: connectionQueryKey,
    queryFn: ({ signal }) => listConnections(signal),
    enabled: cooldown === 0,
  });
}

export function usePlatforms(): UseQueryResult<Platform[]> {
  const cooldown = useAuthCooldown();
  return useQuery({
    queryKey: platformQueryKey,
    queryFn: ({ signal }) => getPlatforms(signal),
    enabled: cooldown === 0,
  });
}

export function useConnectedPlatformKeys(): ConnectedPlatformKey[] {
  const connections = useConnections();
  const platforms = usePlatforms();
  const livePlatformByKey = new Map(
    (platforms.data ?? [])
      .filter((platform) => platform.isActive && platform.status === "LIVE")
      .map((platform) => [platform.key, platform]),
  );

  return (connections.data ?? [])
    .filter((connection) => connection.isDefault)
    .flatMap((connection) => {
      const platform = livePlatformByKey.get(connection.platform.key);
      if (!platform) return [];
      return [
        {
          key: platform.key,
          name: platform.name,
          status: connection.effectiveStatus,
          accountName: connection.platformAccountName,
        },
      ];
    });
}

export function useStartConnection() {
  return useMutation({
    mutationFn: ({
      platform,
      reconnect,
      reconnectId,
      returnTo,
    }: {
      platform: string;
      reconnect?: boolean;
      reconnectId?: string;
      returnTo?: "connections" | "composer";
    }) => startConnection(platform, { reconnect, reconnectId, returnTo }),
  });
}

export function useConnectionCallback() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: completeConnectionCallback,
    onSuccess: (result) => {
      if (result.kind === "no-pages") return;
      if (result.kind === "select-page") {
        client.setQueryData<FacebookPage[]>(
          facebookPagesQueryKey,
          result.pages,
        );
        return;
      }
      client.setQueryData<Connection[]>(connectionQueryKey, (current) => {
        if (!current) return [result.connection];
        const next = current.filter(
          (connection) => connection.id !== result.connection.id,
        );
        return [...next, result.connection];
      });
      void client.invalidateQueries({ queryKey: connectionQueryKey });
    },
  });
}

export function useFacebookPages(enabled: boolean) {
  const cooldown = useAuthCooldown();
  return useQuery({
    queryKey: facebookPagesQueryKey,
    queryFn: ({ signal }) => listFacebookPages(signal),
    enabled: enabled && cooldown === 0,
    retry: false,
  });
}

export function useSelectFacebookPage() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: selectFacebookPage,
    onSuccess: (connection) => {
      client.setQueryData<Connection[]>(connectionQueryKey, (current) => {
        if (!current) return [connection];
        const next = current.filter((item) => item.id !== connection.id);
        return [...next, connection];
      });
      client.removeQueries({ queryKey: facebookPagesQueryKey });
      void client.invalidateQueries({ queryKey: connectionQueryKey });
    },
  });
}

export function useSelectFacebookPages() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: selectFacebookPages,
    onSuccess: (selected) => {
      client.setQueryData<Connection[]>(connectionQueryKey, (current) => {
        const existing = current ?? [];
        const selectedIds = new Set(
          selected.map((connection) => connection.id),
        );
        return [
          ...existing.filter((connection) => !selectedIds.has(connection.id)),
          ...selected,
        ];
      });
      client.removeQueries({ queryKey: facebookPagesQueryKey });
      void client.invalidateQueries({ queryKey: connectionQueryKey });
    },
  });
}

export function useDisconnectConnection() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: disconnectConnection,
    onSuccess: (_result, platform) => {
      client.setQueryData<Connection[]>(connectionQueryKey, (current) =>
        current?.filter((connection) => connection.platform.key !== platform),
      );
      client.removeQueries({ queryKey: facebookPagesQueryKey });
      void client.invalidateQueries({ queryKey: connectionQueryKey });
    },
  });
}

export function useDisconnectById() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: disconnectById,
    onSuccess: (_result, connectionId) => {
      client.setQueryData<Connection[]>(connectionQueryKey, (current) =>
        current?.filter((connection) => connection.id !== connectionId),
      );
      void client.invalidateQueries({ queryKey: connectionQueryKey });
    },
  });
}

export function useSetDefaultConnection() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: setDefaultConnection,
    onSuccess: (updated) => {
      client.setQueryData<Connection[]>(connectionQueryKey, (current) =>
        current?.map((connection) =>
          connection.platform.key === updated.platform.key
            ? { ...connection, isDefault: connection.id === updated.id }
            : connection,
        ),
      );
      void client.invalidateQueries({ queryKey: connectionQueryKey });
    },
  });
}

export function useCheckConnection() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: checkConnection,
    onSuccess: (connection) => {
      client.setQueryData<Connection[]>(connectionQueryKey, (current) =>
        current?.map((item) => (item.id === connection.id ? connection : item)),
      );
      void client.invalidateQueries({ queryKey: connectionQueryKey });
    },
  });
}
