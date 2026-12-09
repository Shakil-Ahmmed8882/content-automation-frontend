import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FacebookNoPagesCard } from "../src/components/modules/connections/FacebookPagePicker";
import {
  bannerCopy,
  normalizeOAuthError,
  OAuthErrorBanner,
} from "../src/components/modules/connections/OAuthErrorBanner";
import { PlatformCard } from "../src/components/modules/connections/PlatformCard";
import type { Connection } from "../src/types/connection.type";
import type { Platform } from "../src/types/platform.type";

const platform: Platform = {
  id: "platform-id",
  key: "linkedin",
  name: "LinkedIn",
  logoUrl: null,
  logoPublicId: null,
  status: "LIVE",
  isActive: true,
  sortOrder: 1,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const connection = (status: Connection["status"]): Connection => ({
  id: "connection-id",
  platform: { key: "linkedin", name: "LinkedIn" },
  platformAccountName: "Taylor Example",
  accountType: "PROFILE",
  status,
  effectiveStatus: status,
  expiresAt: null,
  daysLeft: null,
  grantedScopes: [],
  lastCheckedAt: null,
  lastErrorCode: null,
  isDefault: true,
  isPublishable: status === "ACTIVE" || status === "EXPIRING",
  createdAt: "2026-01-01T00:00:00.000Z",
});

test("PlatformCard renders the current and expired connection states", () => {
  const render = (status: Connection["status"]) =>
    renderToStaticMarkup(
      createElement(PlatformCard, {
        platform,
        connections: [connection(status)],
        pendingConnect: false,
        pendingDisconnectId: null,
        pendingCheckId: null,
        pendingDefaultId: null,
        onConnect: async () => {},
        onCheck: async () => {},
        onDisconnect: async () => {},
        onMakeDefault: async () => {},
      }),
    );
  assert.match(render("ACTIVE"), /Connected/);
  assert.match(render("EXPIRED"), /Connection expired/);
  assert.match(render("EXPIRED"), /Reconnect/);
});

test("Facebook no-Page card explains the next steps and offers a recheck", () => {
  const html = renderToStaticMarkup(
    createElement(FacebookNoPagesCard, { onRestart: () => {} }),
  );
  assert.match(html, /not personal profiles/);
  assert.match(html, /facebook\.com\/pages\/create/);
  assert.match(html, /Check again/);
});

test("OAuth error codes map to distinct plain-language copy", () => {
  assert.equal(normalizeOAuthError("permission-denied"), "permission-denied");
  assert.equal(
    normalizeOAuthError("provider-unavailable"),
    "provider-unavailable",
  );
  assert.equal(normalizeOAuthError("unknown"), null);
  assert.notEqual(
    bannerCopy["permission-denied"],
    bannerCopy["provider-unavailable"],
  );
  const html = renderToStaticMarkup(
    createElement(OAuthErrorBanner, {
      code: "no-pages",
      onDismiss: () => {},
      onReconnect: () => {},
    }),
  );
  assert.match(html, /Create a Facebook Page/);
  assert.match(html, /Check again/);
});
