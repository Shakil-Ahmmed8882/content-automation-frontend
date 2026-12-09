"use client";

import { AlertCircle, Link2, RotateCcw } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { toast } from "sonner";
import { BaseButton } from "@/components/reusable-ui-blocks/buttons/BaseButton";
import { MultipageModal } from "@/components/reusable-ui-blocks/modal/multipage-modal/MultipageModal";
import { NoResultFoundWrapper } from "@/components/reusable-ui-blocks/placeholder/no-results-found-wrapper/NoResultFoundWrapper";
import { BaseSkeleton } from "@/components/reusable-ui-blocks/placeholder/skeletons/BaseSkeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useFacebookPages,
  useSelectFacebookPages,
} from "@/hooks/connection.hook";
import { toApiError } from "@/lib/api-error";
import { apiMessage } from "./connection-ui.helpers";

function PickerSkeleton() {
  return (
    <output aria-label="Loading Facebook Pages" className="block space-y-3">
      {[0, 1, 2].map((item) => (
        <BaseSkeleton key={item} className="h-14 w-full" />
      ))}
    </output>
  );
}

function isExpiredSelection(error: unknown) {
  const normalized = toApiError(error);
  return (
    normalized.status === 400 &&
    normalized.message
      .toLowerCase()
      .includes("no facebook page selection in progress")
  );
}

export function FacebookNoPagesCard({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="rounded-lg border border-border bg-muted p-5 text-center">
      <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-md bg-card text-muted-foreground">
        <Link2 aria-hidden="true" className="size-5" />
      </div>
      <p className="font-medium">
        Facebook only lets apps publish to Pages, not personal profiles.
      </p>
      <ol className="mt-3 space-y-1 text-left text-sm text-muted-foreground">
        <li>1. Create a Page (about 2 minutes).</li>
        <li>2. Come back here.</li>
        <li>3. Check again.</li>
      </ol>
      <a
        href="https://www.facebook.com/pages/create"
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
      >
        Create a Facebook Page
      </a>
      <BaseButton
        type="button"
        onClick={onRestart}
        className="mt-4 h-10 rounded-sm border border-border bg-background px-4 text-sm text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
      >
        Check again
      </BaseButton>
    </div>
  );
}

export function FacebookPagePicker({
  open,
  onClose,
  onRestart,
}: {
  open: boolean;
  onClose: () => void;
  onRestart: () => Promise<void>;
}) {
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const optionIdPrefix = useId();
  const pages = useFacebookPages(open);
  const selectPages = useSelectFacebookPages();
  const selectedPages = useMemo(
    () => pages.data?.filter((page) => selectedPageIds.includes(page.id)) ?? [],
    [pages.data, selectedPageIds],
  );

  useEffect(() => {
    if (open) {
      setSelectedPageIds([]);
      setFormError(null);
    }
  }, [open]);

  async function submit() {
    if (selectedPageIds.length === 0 || selectPages.isPending) return;
    setFormError(null);
    try {
      await selectPages.mutateAsync(selectedPageIds);
      toast.success(
        selectedPages.length === 1
          ? `Facebook Page connected: ${selectedPages[0]?.name}.`
          : `${selectedPages.length} Facebook Pages connected.`,
      );
      onClose();
    } catch (error) {
      const message = apiMessage(error);
      setFormError(message);
      toast.error(message);
    }
  }

  async function restart() {
    try {
      await onRestart();
    } catch (error) {
      toast.error(apiMessage(error));
    }
  }

  return (
    <MultipageModal
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      initialPageId="choose-page"
      className="!bg-card !text-foreground"
      overlayDismiss="at-root"
    >
      <MultipageModal.Page id="choose-page" maxWidth="max-w-[560px]">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="eyebrow">Facebook</p>
            <h2 className="text-2xl font-semibold tracking-[-0.04em]">
              Choose a Facebook Page
            </h2>
            <p className="text-sm text-muted-foreground">
              Choose one or more Pages to connect. You can set a default and
              disconnect each Page later from Connections.
            </p>
          </div>

          {pages.isPending ? (
            <PickerSkeleton />
          ) : pages.isError ? (
            <div
              role="alert"
              className="rounded-lg border border-border bg-muted p-4"
            >
              {isExpiredSelection(pages.error) ? (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <AlertCircle
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-warning"
                    />
                    <div>
                      <p className="font-medium">Selection expired</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Connect Facebook again to choose a Page.
                      </p>
                    </div>
                  </div>
                  <BaseButton
                    type="button"
                    onClick={restart}
                    className="h-10 rounded-sm bg-primary px-4 text-sm text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    Connect Facebook
                  </BaseButton>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {apiMessage(pages.error)}
                  </p>
                  <BaseButton
                    type="button"
                    onClick={() => void pages.refetch()}
                    disabled={pages.isFetching}
                    className="h-10 rounded-sm border border-border bg-background px-4 text-sm text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <RotateCcw aria-hidden="true" className="size-4" />
                    Try again
                  </BaseButton>
                </div>
              )}
            </div>
          ) : (
            <NoResultFoundWrapper
              data={pages.data ?? []}
              fallback={
                <FacebookNoPagesCard onRestart={() => void restart()} />
              }
            >
              <fieldset className="space-y-3">
                <legend className="text-sm font-medium">
                  Choose Facebook Pages
                </legend>
                {(pages.data ?? []).map((page, index) => {
                  const optionId = `${optionIdPrefix}-${index}`;
                  return (
                    <label
                      key={page.id}
                      htmlFor={optionId}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-background p-4 text-sm transition-[background-color,border-color] duration-150 hover:bg-accent has-[[data-state=checked]]:border-ring"
                    >
                      <Checkbox
                        id={optionId}
                        checked={selectedPageIds.includes(page.id)}
                        onCheckedChange={(checked) =>
                          setSelectedPageIds((current) =>
                            checked === true
                              ? Array.from(new Set([...current, page.id]))
                              : current.filter((id) => id !== page.id),
                          )
                        }
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {page.name}
                      </span>
                      {page.category ? (
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {page.category}
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </fieldset>
            </NoResultFoundWrapper>
          )}

          {formError ? (
            <p role="alert" className="text-sm text-destructive-text">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <BaseButton
              type="button"
              onClick={onClose}
              disabled={selectPages.isPending}
              className="h-10 rounded-sm border border-border bg-background px-4 text-sm text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              Cancel
            </BaseButton>
            <BaseButton
              type="button"
              onClick={submit}
              disabled={
                selectedPageIds.length === 0 ||
                selectPages.isPending ||
                pages.isPending ||
                pages.isError ||
                (pages.data ?? []).length === 0
              }
              isLoading={selectPages.isPending}
              aria-busy={selectPages.isPending}
              className="h-10 rounded-sm bg-primary px-4 text-sm text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-ring"
            >
              Connect {selectedPageIds.length || "selected"} Page
              {selectedPageIds.length === 1 ? "" : "s"}
            </BaseButton>
          </div>
        </div>
      </MultipageModal.Page>
    </MultipageModal>
  );
}
