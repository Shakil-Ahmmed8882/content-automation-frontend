"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { BaseButton } from "@/components/reusable-ui-blocks/buttons/BaseButton";
import { BaseSkeleton } from "@/components/reusable-ui-blocks/placeholder/skeletons/BaseSkeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { useConnections } from "@/hooks/connection.hook";
import { usePublishPost } from "@/hooks/execution.hook";
import { usePost } from "@/hooks/post.hook";
import { cn } from "@/lib/utils";
import { routes } from "@/routes/app.routes";
import type { Connection } from "@/types/connection.type";
import {
  getErrorMessage,
  needsConnectionAction,
  platformNameFromKey,
} from "./utils";

type ConnectionOption = {
  key: string;
  name: string;
  connections: Connection[];
};

function parsePublishParam(value: string | null) {
  if (!value) return [];
  return Array.from(
    new Set(
      value
        .split(",")
        .map((key) => key.trim().toLowerCase())
        .filter(Boolean),
    ),
  );
}

function connectionMessage(connection: Connection | undefined) {
  if (
    !connection ||
    connection.effectiveStatus === "ACTIVE" ||
    connection.effectiveStatus === "EXPIRING"
  )
    return null;
  if (connection.effectiveStatus === "EXPIRED")
    return "Connection expired. Please reconnect.";
  if (connection.effectiveStatus === "REVOKED")
    return "Access was removed. Reconnect this account.";
  return "This connection needs attention. Check or reconnect it.";
}

export function PublishPanel({ postId }: { postId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedKeys = useMemo(
    () => parsePublishParam(searchParams.get("publish")),
    [searchParams],
  );
  const requestedKeySignature = requestedKeys.join(",");
  const appliedPublishParam = useRef<string | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [selectedConnectionIds, setSelectedConnectionIds] = useState<
    Record<string, string>
  >({});
  const connections = useConnections();
  const post = usePost(postId);
  const publish = usePublishPost();

  const options = useMemo<ConnectionOption[]>(
    () =>
      Array.from(
        (connections.data ?? [])
          .reduce((groups, connection) => {
            const current = groups.get(connection.platform.key) ?? {
              key: connection.platform.key,
              name: connection.platform.name,
              connections: [],
            };
            current.connections.push(connection);
            groups.set(connection.platform.key, current);
            return groups;
          }, new Map<string, ConnectionOption>())
          .values(),
      ),
    [connections.data],
  );

  useEffect(() => {
    setSelectedConnectionIds((current) => {
      let changed = false;
      const next = { ...current };
      for (const option of options) {
        if (!next[option.key]) {
          next[option.key] =
            option.connections.find(
              (connection) => connection.isDefault && connection.isPublishable,
            )?.id ??
            option.connections.find((connection) => connection.isPublishable)
              ?.id ??
            "";
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }, [options]);

  useEffect(() => {
    if (
      requestedKeySignature === appliedPublishParam.current ||
      options.length === 0
    ) {
      return;
    }
    appliedPublishParam.current = requestedKeySignature;
    setSelectedKeys(
      requestedKeys.filter((key) =>
        options.some(
          (option) =>
            option.key === key &&
            option.connections.some((connection) => connection.isPublishable),
        ),
      ),
    );
  }, [options, requestedKeySignature, requestedKeys]);

  const missingRequestedKeys = requestedKeys.filter(
    (key) => !options.some((option) => option.key === key),
  );
  const expiredRequestedOptions = options.filter(
    (option) =>
      requestedKeys.includes(option.key) &&
      !option.connections.some((connection) => connection.isPublishable),
  );
  const hasPostContent = Boolean(post.data?.content.trim());
  const disabledReason = !hasPostContent
    ? "This post has no content to publish."
    : selectedKeys.length === 0
      ? "Select at least one platform"
      : null;
  const canPublish =
    selectedKeys.length > 0 &&
    hasPostContent &&
    !publish.isPending &&
    !connections.isPending &&
    !post.isPending;

  function togglePlatform(key: string, checked: boolean) {
    setSelectedKeys((current) => {
      if (checked) return Array.from(new Set([...current, key]));
      return current.filter((item) => item !== key);
    });
  }

  function clearPublishParam() {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("publish");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function handlePublish() {
    if (!canPublish) return;
    publish.mutate(
      {
        postId,
        targets: selectedKeys.map((platformKey) => ({
          platformKey,
          connectionId: selectedConnectionIds[platformKey] || undefined,
        })),
      },
      {
        onSuccess: (result) => {
          clearPublishParam();
          toast.success("Publishing started. You can leave this page.");
          router.push(routes.executionDetail(result.executionId));
        },
        onError: (error) => {
          const message = getErrorMessage(error);
          toast.error(message, {
            action: needsConnectionAction(message)
              ? {
                  label: "Connections",
                  onClick: () => router.push(routes.connections),
                }
              : undefined,
          });
        },
      },
    );
  }

  if (connections.isPending || post.isPending) {
    return (
      <section className="rounded-lg border border-border bg-card p-6 shadow-card">
        <BaseSkeleton className="h-6 w-40" />
        <BaseSkeleton className="mt-4 h-20 w-full" />
        <BaseSkeleton className="mt-3 h-10 w-36" />
      </section>
    );
  }

  if (connections.isError || post.isError) {
    const message = getErrorMessage(connections.error ?? post.error);
    return (
      <section className="rounded-lg border border-border bg-card p-6 shadow-card">
        <h2 className="text-display-sm tracking-[-0.04em]">Publish now</h2>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <BaseButton
          type="button"
          className="mt-5 bg-primary text-primary-foreground hover:bg-primary-hover"
          onClick={() => {
            void connections.refetch();
            void post.refetch();
          }}
        >
          Try again
        </BaseButton>
      </section>
    );
  }

  return (
    <section
      className="rounded-lg border border-border bg-card p-6 shadow-card"
      aria-labelledby="publish-panel-title"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow">Publish</p>
          <h2
            id="publish-panel-title"
            className="mt-2 text-display-sm tracking-[-0.04em]"
          >
            Publish now
          </h2>
        </div>
        <Link
          href={routes.connections}
          className="text-sm font-medium text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          Manage connections
        </Link>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Choose where this saved post should be published. Nothing starts until
        you press Publish now.
      </p>

      <fieldset className="mt-6 space-y-3">
        <legend className="sr-only">Platforms</legend>
        {options.length === 0 ? (
          <div className="rounded-md border border-border bg-muted/40 p-4">
            <p className="text-sm font-medium">
              Connect LinkedIn before publishing.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a live LinkedIn or Facebook connection to publish this post.
            </p>
          </div>
        ) : (
          options.map((option) => {
            const publishable = option.connections.filter(
              (connection) => connection.isPublishable,
            );
            const selectedConnection =
              publishable.find(
                (connection) =>
                  connection.id === selectedConnectionIds[option.key],
              ) ??
              publishable.find((connection) => connection.isDefault) ??
              publishable[0];
            const statusConnection =
              selectedConnection ??
              option.connections.find((connection) => connection.isDefault) ??
              option.connections[0];
            const disabled = !selectedConnection;
            const message = connectionMessage(statusConnection);
            const checkboxId = `publish-${option.key}`;
            return (
              <div
                key={option.key}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-md border border-border bg-background p-4 transition-[border-color,background-color] duration-150",
                  "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40",
                  disabled && "cursor-not-allowed opacity-70",
                )}
              >
                <Checkbox
                  id={checkboxId}
                  className="mt-0.5"
                  checked={selectedKeys.includes(option.key)}
                  disabled={disabled}
                  aria-label={`Publish to ${option.name}`}
                  onCheckedChange={(checked) =>
                    togglePlatform(option.key, checked === true)
                  }
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <label
                    htmlFor={checkboxId}
                    className="block text-sm leading-5 font-medium"
                  >
                    {option.name}
                  </label>
                  {publishable.length > 1 ? (
                    <label className="block max-w-sm text-xs text-muted-foreground">
                      <span className="mb-1 block">Publish as</span>
                      <select
                        className="h-9 w-full rounded-sm border border-border bg-card px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                        value={selectedConnection?.id ?? ""}
                        onChange={(event) =>
                          setSelectedConnectionIds((current) => ({
                            ...current,
                            [option.key]: event.target.value,
                          }))
                        }
                      >
                        {publishable.map((connection) => (
                          <option key={connection.id} value={connection.id}>
                            {connection.platformAccountName ?? "Linked account"}
                            {connection.isDefault ? " (default)" : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : selectedConnection ? (
                    <span className="block text-xs text-muted-foreground">
                      {selectedConnection.platformAccountName ??
                        "Linked account"}
                    </span>
                  ) : null}
                  {message ? (
                    <span className="block text-xs text-warning">
                      {message}
                    </span>
                  ) : null}
                  {statusConnection && !statusConnection.isPublishable ? (
                    <Link
                      href={routes.connections}
                      className="inline-flex text-xs text-link underline-offset-4 hover:underline"
                    >
                      Reconnect
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </fieldset>

      {[
        ...missingRequestedKeys,
        ...expiredRequestedOptions.map((item) => item.key),
      ].length > 0 ? (
        <div className="mt-4 rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
          {missingRequestedKeys.map((key) => (
            <p key={key}>
              Connect {platformNameFromKey(key)} before publishing.
            </p>
          ))}
          {expiredRequestedOptions.map((option) => {
            const unavailable =
              option.connections.find(
                (connection) =>
                  connection.isDefault && !connection.isPublishable,
              ) ??
              option.connections.find(
                (connection) => !connection.isPublishable,
              );
            return (
              <p key={option.key}>
                {option.name}:{" "}
                {connectionMessage(unavailable) ??
                  "Reconnect this account before publishing."}
              </p>
            );
          })}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <BaseButton
          type="button"
          className="bg-primary text-primary-foreground hover:bg-primary-hover active:scale-[0.96]"
          isLoading={publish.isPending}
          disabled={!canPublish}
          onClick={handlePublish}
        >
          Publish now
        </BaseButton>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {disabledReason ?? "Publishing creates a server-side execution."}
        </p>
      </div>
    </section>
  );
}
