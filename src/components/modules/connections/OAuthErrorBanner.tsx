"use client";

import { AlertCircle, RotateCcw, X } from "lucide-react";
import { BaseButton } from "@/components/reusable-ui-blocks/buttons/BaseButton";

export const bannerCopy = {
  cancelled: "Connection cancelled.",
  "invalid-state": "That connection attempt expired. Please try again.",
  "permission-denied":
    "You didn't allow all the permissions we need to post for you. Try again and keep every box ticked.",
  "no-pages": "We couldn't find a Facebook Page you manage.",
  "app-not-authorized":
    "Facebook or LinkedIn isn't open to your account yet. We're finishing platform approval. Please contact support.",
  "provider-unavailable": "The platform didn't respond. Try again in a minute.",
  "token-exchange-failed":
    "We couldn't finish connecting your account. If this keeps happening, contact support.",
  "account-in-use": "That account is already connected to another user.",
  failed:
    "We couldn't complete the connection. If this keeps happening, contact support.",
} as const;

export type OAuthErrorCode = keyof typeof bannerCopy;

export function normalizeOAuthError(
  value: string | null,
): OAuthErrorCode | null {
  return value && Object.hasOwn(bannerCopy, value)
    ? (value as OAuthErrorCode)
    : null;
}

export function OAuthErrorBanner({
  code,
  onDismiss,
  onReconnect,
}: {
  code: OAuthErrorCode;
  onDismiss: () => void;
  onReconnect?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm"
    >
      <div className="flex min-w-0 gap-3">
        <AlertCircle
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-destructive"
        />
        <div>
          <p className="font-medium">Connection issue</p>
          <p className="mt-1 text-muted-foreground">{bannerCopy[code]}</p>
          {code === "no-pages" ? (
            <div className="mt-3 rounded-md border border-border bg-background p-4">
              <p className="font-medium">
                Facebook only lets apps post to Pages, not personal profiles.
              </p>
              <p className="mt-1 text-muted-foreground">
                Create a Page, come back here, then check again.
              </p>
              <a
                href="https://www.facebook.com/pages/create"
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                Create a Facebook Page
              </a>
              {onReconnect ? (
                <BaseButton
                  type="button"
                  onClick={onReconnect}
                  className="mt-3 flex h-9 rounded-sm border border-border bg-card px-3 text-sm text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Check again
                </BaseButton>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <BaseButton
        type="button"
        aria-label="Dismiss connection error"
        onClick={onDismiss}
        className="h-8 w-8 shrink-0 rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-4" />
      </BaseButton>
    </div>
  );
}
