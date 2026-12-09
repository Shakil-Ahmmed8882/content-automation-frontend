"use client";

import { Lock, Share2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import AuthLoading from "@/components/modules/auth/AuthLoading";
import { GuestOnly } from "@/components/modules/auth/SessionGuard";
import { routes } from "@/routes";

function AuthBrand() {
  return (
    <Link
      href="/"
      className="auth-locked-brand"
      aria-label="Content Automation home"
    >
      <span className="auth-locked-brand-mark">
        <Share2 aria-hidden="true" />
      </span>
      <span>Content Automation</span>
    </Link>
  );
}

function PlatformStrip() {
  return (
    <ul className="auth-locked-platform-strip">
      <li>
        <span className="auth-platform-mark auth-platform-mark-linkedin">
          in
        </span>
        LinkedIn
      </li>
      <li>
        <span className="auth-platform-mark auth-platform-mark-facebook">
          f
        </span>
        Facebook Page
      </li>
      <li>
        <Lock aria-hidden="true" />
        Tokens encrypted server-side
      </li>
    </ul>
  );
}

export default function AuthLayoutFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lockedDesign =
    pathname === routes.login || pathname === routes.register;

  if (!lockedDesign) {
    return (
      <main
        id="main"
        className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-8 px-4 py-12"
      >
        <Logo />
        <Suspense fallback={<AuthLoading />}>
          <GuestOnly>{children}</GuestOnly>
        </Suspense>
      </main>
    );
  }

  return (
    <div className="auth-locked-page">
      <div aria-hidden="true" className="auth-locked-glow" />
      <AuthBrand />
      <main id="main" className="auth-locked-main">
        <Suspense fallback={<AuthLoading />}>
          <GuestOnly>{children}</GuestOnly>
        </Suspense>
      </main>
      <PlatformStrip />
    </div>
  );
}
