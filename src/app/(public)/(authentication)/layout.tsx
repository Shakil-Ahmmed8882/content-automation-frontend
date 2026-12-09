import AuthLayoutFrame from "@/components/modules/auth/AuthLayoutFrame";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-sm bg-primary p-3 text-primary-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <AuthLayoutFrame>{children}</AuthLayoutFrame>
    </>
  );
}
