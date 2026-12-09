import type { ReactNode } from "react";

export default function AuthCard({
  title,
  description,
  children,
  footer,
  footerInsideCard = false,
}: {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  footerInsideCard?: boolean;
}) {
  return (
    <div className="auth-card-wrap w-full max-w-sm">
      <section className="auth-card rounded-lg bg-card p-6 shadow-float sm:p-8">
        <div className="auth-card-header mb-8 space-y-2" aria-live="polite">
          <h1 className="text-display-md tracking-[-0.04em]">{title}</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        {children}
        {footer && footerInsideCard && (
          <div className="auth-card-footer auth-card-footer-inside">
            {footer}
          </div>
        )}
      </section>
      {footer && !footerInsideCard && (
        <div className="auth-card-footer auth-card-footer-outside mt-6 text-center text-sm text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  );
}
