import { Suspense } from "react";
import { DataDeletionStatus } from "./DataDeletionStatus";

export default function DataDeletionStatusPage() {
  return (
    <Suspense
      fallback={
        <p className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted-foreground">
          Loading deletion status…
        </p>
      }
    >
      <DataDeletionStatus />
    </Suspense>
  );
}
