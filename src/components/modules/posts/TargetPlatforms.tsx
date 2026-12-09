"use client";

import { Link2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { BaseSkeleton } from "@/components/reusable-ui-blocks/placeholder/skeletons/BaseSkeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useConnections, usePlatforms } from "@/hooks/connection.hook";
import { toApiError } from "@/lib/api-error";
import { routes } from "@/routes";
import type { Connection, Platform } from "@/types/connection.type";
import { PostNotice } from "./PostNotice";

type TargetPlatform = {
  key: string;
  name: string;
  status: Connection["effectiveStatus"] | "COMING_SOON" | "NOT_CONNECTED";
  accountName: string | null;
  isPublishable: boolean;
  platform: Platform;
};

function buildTargets(platforms: Platform[], connections: Connection[]) {
  const connectionsByKey = new Map<string, Connection[]>();
  for (const connection of connections) {
    const group = connectionsByKey.get(connection.platform.key) ?? [];
    group.push(connection);
    connectionsByKey.set(connection.platform.key, group);
  }
  return platforms
    .filter((platform) => platform.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
    .map<TargetPlatform>((platform) => {
      const accounts = connectionsByKey.get(platform.key) ?? [];
      const connection =
        accounts.find((item) => item.isDefault && item.isPublishable) ??
        accounts.find((item) => item.isPublishable) ??
        accounts.find((item) => item.isDefault) ??
        accounts[0];
      if (platform.status === "COMING_SOON") {
        return {
          key: platform.key,
          name: platform.name,
          status: "COMING_SOON",
          accountName: null,
          isPublishable: false,
          platform,
        };
      }
      if (!connection) {
        return {
          key: platform.key,
          name: platform.name,
          status: "NOT_CONNECTED",
          accountName: null,
          isPublishable: false,
          platform,
        };
      }
      return {
        key: platform.key,
        name: platform.name,
        status: connection.effectiveStatus,
        accountName: connection.platformAccountName,
        isPublishable: connection.isPublishable,
        platform,
      };
    });
}

function TargetSkeleton() {
  return (
    <output aria-label="Loading publish targets" className="block space-y-3">
      {[0, 1].map((key) => (
        <BaseSkeleton key={key} className="h-16 w-full" />
      ))}
    </output>
  );
}

function targetReason(target: TargetPlatform) {
  if (target.isPublishable) return "Connected";
  if (target.status === "EXPIRED") return "Connection expired";
  if (target.status === "COMING_SOON") return "Coming soon";
  return "Connect first";
}

export function TargetPlatforms({
  value,
  onChange,
  onAvailabilityChange,
  disabled = false,
  error,
}: {
  value: string[];
  onChange: (keys: string[]) => void;
  onAvailabilityChange?: (hasConnectedPlatforms: boolean) => void;
  disabled?: boolean;
  error?: string | null;
}) {
  const platforms = usePlatforms();
  const connections = useConnections();
  const targets = useMemo(
    () => buildTargets(platforms.data ?? [], connections.data ?? []),
    [connections.data, platforms.data],
  );
  const connectedKeys = useMemo(
    () =>
      targets
        .filter((target) => target.isPublishable)
        .map((target) => target.key),
    [targets],
  );
  const connectedKeySet = useMemo(
    () => new Set(connectedKeys),
    [connectedKeys],
  );
  const hasConnectedPlatforms = connectedKeys.length > 0;

  useEffect(() => {
    onAvailabilityChange?.(hasConnectedPlatforms);
  }, [hasConnectedPlatforms, onAvailabilityChange]);

  useEffect(() => {
    const next = value.filter((key) => connectedKeySet.has(key));
    if (next.length !== value.length) onChange(next);
  }, [connectedKeySet, onChange, value]);

  function toggle(key: string, checked: boolean) {
    if (checked) {
      onChange(Array.from(new Set([...value, key])));
      return;
    }
    onChange(value.filter((selected) => selected !== key));
  }

  const loadError = platforms.error ?? connections.error;

  return (
    <fieldset className="space-y-4" disabled={disabled}>
      <legend className="mb-1 w-full p-0 text-sm leading-5 font-medium">
        Publish to
      </legend>
      <p className="text-xs leading-5 text-muted-foreground">
        Targets are chosen for publishing only. Saved posts stay immutable.
      </p>
      {loadError ? (
        <PostNotice tone="error">
          <p>{toApiError(loadError).userMessage}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => {
              void platforms.refetch();
              void connections.refetch();
            }}
            disabled={platforms.isFetching || connections.isFetching}
          >
            Try again
          </Button>
        </PostNotice>
      ) : platforms.isPending || connections.isPending ? (
        <TargetSkeleton />
      ) : (
        <>
          {!hasConnectedPlatforms ? (
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex gap-3">
                <span className="rounded-md bg-muted p-2 text-muted-foreground">
                  <Link2 className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-2">
                  <p className="text-sm font-medium">
                    Connect LinkedIn or Facebook to publish.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    You can still save a draft and publish it after connecting a
                    platform.
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link href={routes.connections}>Go to connections</Link>
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
          <div className="space-y-3">
            {targets.map((target) => {
              const inputId = `target-${target.key}`;
              const reasonId = `${inputId}-reason`;
              const connected = target.isPublishable;
              return (
                <div
                  key={target.key}
                  className={`rounded-lg border p-4 ${
                    connected
                      ? "border-border bg-card"
                      : "border-border bg-muted/40"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id={inputId}
                      className="mt-0.5"
                      checked={value.includes(target.key)}
                      disabled={!connected || disabled}
                      aria-describedby={reasonId}
                      onCheckedChange={(checked) =>
                        toggle(target.key, checked === true)
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor={inputId}
                        className={`block text-sm leading-5 font-medium ${
                          connected && !disabled
                            ? "cursor-pointer"
                            : "cursor-not-allowed"
                        }`}
                      >
                        {target.name}
                      </label>
                      <p
                        id={reasonId}
                        className="mt-1 text-xs text-muted-foreground"
                      >
                        {target.accountName
                          ? `${targetReason(target)} as ${target.accountName}`
                          : targetReason(target)}
                      </p>
                      {target.status === "EXPIRED" ||
                      target.status === "REVOKED" ||
                      target.status === "ERROR" ? (
                        <Link
                          href={routes.connections}
                          className="mt-2 inline-flex rounded-sm text-xs text-link hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          Reconnect
                        </Link>
                      ) : null}
                      {target.status === "NOT_CONNECTED" ? (
                        <Link
                          href={routes.connections}
                          className="mt-2 inline-flex rounded-sm text-xs text-link hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          Connect first
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {error ? (
            <p role="alert" className="text-xs leading-5 text-destructive-text">
              {error}
            </p>
          ) : null}
        </>
      )}
    </fieldset>
  );
}
