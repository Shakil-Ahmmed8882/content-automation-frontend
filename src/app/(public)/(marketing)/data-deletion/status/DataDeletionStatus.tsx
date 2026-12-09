"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import apiClient from "@/lib/apiClient";

type DeletionStatus = {
  status: string;
  createdAt: string;
  completedAt: string | null;
};

export function DataDeletionStatus() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const [result, setResult] = useState<DeletionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setError("A confirmation code is required to check this request.");
      return;
    }
    let active = true;
    apiClient<DeletionStatus>(
      `/legal/data-deletion/${encodeURIComponent(code)}`,
      {
        skipAuthRefresh: true,
        suppressSessionExpiry: true,
      },
    )
      .then((response) => {
        if (active) setResult(response.data);
      })
      .catch(() => {
        if (active)
          setError(
            "We couldn't find this deletion request. Check the confirmation code and try again.",
          );
      });
    return () => {
      active = false;
    };
  }, [code]);

  return (
    <section className="mx-auto max-w-3xl space-y-4 px-4 py-16 sm:px-6">
      <p className="eyebrow">Privacy</p>
      <h1 className="text-4xl font-semibold tracking-[-0.04em]">
        Data deletion status
      </h1>
      {error ? (
        <p role="alert" className="text-sm text-destructive-text">
          {error}
        </p>
      ) : null}
      {result ? (
        <div className="rounded-lg border border-border bg-card p-5 text-sm">
          <p>
            Status: <strong>{result.status.toLowerCase()}</strong>
          </p>
          <p className="mt-2 text-muted-foreground">
            Facebook connection data associated with this request has been
            deleted.
          </p>
        </div>
      ) : !error ? (
        <p className="text-sm text-muted-foreground">Checking your request…</p>
      ) : null}
    </section>
  );
}
