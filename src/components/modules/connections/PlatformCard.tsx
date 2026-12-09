"use client";

import { CalendarClock, Link2, Star } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { platformIcons } from "@/components/brand/PlatformIcons";
import { BaseButton } from "@/components/reusable-ui-blocks/buttons/BaseButton";
import { BaseImage } from "@/components/reusable-ui-blocks/images/BaseImage";
import { DeleteConfirmModal } from "@/components/reusable-ui-blocks/modal/veriations/DeleteConfirmModal";
import { cn } from "@/lib/utils";
import type { Connection } from "@/types/connection.type";
import type { Platform } from "@/types/platform.type";
import { ConnectionStatusBadge } from "./ConnectionStatusBadge";
import { apiMessage, formatDate } from "./connection-ui.helpers";

const BRAND_TEXT_CLASS: Record<string, string> = {
  linkedin: "text-brand-linkedin",
  facebook: "text-brand-facebook",
};

function PlatformLogo({
  platform,
  connected,
}: {
  platform: Platform;
  connected: boolean;
}) {
  const Icon = platformIcons[platform.key as keyof typeof platformIcons];
  const brandClass = BRAND_TEXT_CLASS[platform.key];
  return (
    <div
      data-connected={connected}
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-md bg-muted outline outline-1 outline-border transition-colors",
        connected && brandClass ? brandClass : "text-muted-foreground",
      )}
    >
      {platform.logoUrl ? (
        <BaseImage
          src={platform.logoUrl}
          alt=""
          aria-hidden="true"
          className="size-12 rounded-md"
          imgClass={cn(
            "object-contain p-2 transition-[filter,opacity]",
            !connected && "opacity-50 grayscale",
          )}
          sizes="48px"
        />
      ) : Icon ? (
        <Icon aria-hidden="true" className="size-7" />
      ) : (
        <Link2 aria-hidden="true" className="size-5" />
      )}
    </div>
  );
}

export function PlatformCard({
  platform,
  connections,
  pendingConnect,
  pendingDisconnectId,
  pendingCheckId,
  pendingDefaultId,
  onConnect,
  onCheck,
  onDisconnect,
  onMakeDefault,
}: {
  platform: Platform;
  connections: Connection[];
  pendingConnect: boolean;
  pendingDisconnectId: string | null;
  pendingCheckId: string | null;
  pendingDefaultId: string | null;
  onConnect: (platformKey: string, reconnectId?: string) => Promise<void>;
  onCheck: (connectionId: string) => Promise<void>;
  onDisconnect: (connectionId: string) => Promise<void>;
  onMakeDefault: (connectionId: string) => Promise<void>;
}) {
  const titleId = useId();
  const [confirming, setConfirming] = useState<Connection | null>(null);
  const comingSoon = platform.status === "COMING_SOON";
  const hasConnections = connections.length > 0;
  const connected = connections.some((connection) => connection.isPublishable);

  async function confirmDisconnect() {
    if (!confirming) return;
    try {
      await onDisconnect(confirming.id);
      setConfirming(null);
    } catch (error) {
      toast.error(apiMessage(error));
    }
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex min-w-0 flex-col gap-5 rounded-lg bg-card p-5 shadow-card sm:p-6",
        comingSoon && "opacity-70",
      )}
    >
      <div className="flex min-w-0 items-start gap-4">
        <PlatformLogo platform={platform} connected={connected} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <h2
              id={titleId}
              className="truncate text-lg font-semibold tracking-[-0.02em]"
            >
              {platform.name}
            </h2>
            {comingSoon ? (
              <ConnectionStatusBadge status="COMING_SOON" />
            ) : hasConnections ? (
              <span className="rounded-sm border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                {connections.length} account
                {connections.length === 1 ? "" : "s"}
              </span>
            ) : (
              <ConnectionStatusBadge status="NOT_CONNECTED" />
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {comingSoon
              ? "This platform is not available to connect yet."
              : hasConnections
                ? "Choose which account is the default for publishing."
                : "Link an account to publish to this platform."}
          </p>
        </div>
      </div>

      {connections.length ? (
        <ul className="space-y-3">
          {connections.map((connection) => {
            const reconnecting = connection.effectiveStatus !== "ACTIVE";
            return (
              <li
                key={connection.id}
                className="rounded-md border border-border bg-background p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium">
                        {connection.platformAccountName ?? "Linked account"}
                      </p>
                      <span className="rounded-sm border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        {connection.accountType === "PAGE"
                          ? "Page"
                          : connection.accountType === "ORGANIZATION"
                            ? "Organization"
                            : "Profile"}
                      </span>
                      {connection.isDefault ? (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-primary/10 px-2 py-0.5 text-xs text-primary">
                          <Star aria-hidden="true" className="size-3" /> Default
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <ConnectionStatusBadge
                        status={connection.effectiveStatus}
                      />
                      {connection.effectiveStatus === "EXPIRING" &&
                      connection.daysLeft !== null ? (
                        <span className="text-xs text-warning">
                          Expires in {connection.daysLeft} day
                          {connection.daysLeft === 1 ? "" : "s"}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Connected{" "}
                      <time dateTime={connection.createdAt}>
                        {formatDate(connection.createdAt)}
                      </time>
                      {connection.expiresAt ? (
                        <>
                          {" "}
                          ·{" "}
                          <CalendarClock
                            aria-hidden="true"
                            className="inline size-3.5"
                          />{" "}
                          expires{" "}
                          <time dateTime={connection.expiresAt}>
                            {formatDate(connection.expiresAt)}
                          </time>
                        </>
                      ) : null}
                    </p>
                    {connection.lastErrorCode ? (
                      <p className="text-xs text-warning">
                        Last check: {connection.lastErrorCode}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {reconnecting ? (
                      <BaseButton
                        type="button"
                        isLoading={pendingConnect}
                        disabled={pendingConnect}
                        onClick={() => onConnect(platform.key, connection.id)}
                        className="h-9 rounded-sm bg-primary px-3 text-sm text-primary-foreground hover:bg-primary-hover"
                      >
                        Reconnect
                      </BaseButton>
                    ) : null}
                    <BaseButton
                      type="button"
                      isLoading={pendingCheckId === connection.id}
                      disabled={pendingCheckId === connection.id}
                      onClick={() => onCheck(connection.id)}
                      className="h-9 rounded-sm border border-border bg-card px-3 text-sm text-foreground hover:bg-accent"
                    >
                      Check now
                    </BaseButton>
                    {!connection.isDefault ? (
                      <BaseButton
                        type="button"
                        isLoading={pendingDefaultId === connection.id}
                        disabled={pendingDefaultId === connection.id}
                        onClick={() => onMakeDefault(connection.id)}
                        className="h-9 rounded-sm border border-border bg-card px-3 text-sm text-foreground hover:bg-accent"
                      >
                        Make default
                      </BaseButton>
                    ) : null}
                    <BaseButton
                      type="button"
                      disabled={pendingDisconnectId === connection.id}
                      onClick={() => setConfirming(connection)}
                      className="h-9 rounded-sm border border-border bg-card px-3 text-sm text-foreground hover:bg-accent"
                    >
                      Disconnect
                    </BaseButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <div className="flex flex-wrap gap-2" aria-live="polite">
        {comingSoon ? (
          <BaseButton
            type="button"
            disabled
            className="h-10 rounded-sm border border-border bg-muted px-4 text-sm text-muted-foreground"
          >
            Coming soon
          </BaseButton>
        ) : (
          <BaseButton
            type="button"
            disabled={pendingConnect}
            isLoading={pendingConnect}
            onClick={() => onConnect(platform.key)}
            className="h-10 rounded-sm bg-primary px-4 text-sm text-primary-foreground hover:bg-primary-hover"
          >
            {pendingConnect
              ? "Redirecting…"
              : hasConnections
                ? `Connect another ${platform.key === "facebook" ? "Page" : "account"}`
                : "Connect"}
          </BaseButton>
        )}
      </div>

      {confirming ? (
        <DeleteConfirmModal
          open
          loading={pendingDisconnectId === confirming.id}
          title={`Disconnect ${confirming.platformAccountName ?? platform.name}?`}
          message="You won't be able to publish to this account until you reconnect. Existing posts and history are kept."
          confirmLabel="Disconnect"
          cancelLabel="Keep connection"
          onClose={() => setConfirming(null)}
          onConfirm={confirmDisconnect}
        />
      ) : null}
    </section>
  );
}
