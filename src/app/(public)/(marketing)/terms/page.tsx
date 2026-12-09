export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6">
      <header className="space-y-3">
        <p className="eyebrow">Legal</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em]">
          Terms of service
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated December 9, 2026.
        </p>
      </header>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Using the service</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          You may use this service to prepare content and publish it to social
          accounts you control or are authorized to manage. You are responsible
          for the content you submit and for following the rules that apply to
          your accounts and posts.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Connected accounts</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Connecting an account authorizes the service to verify that connection
          and publish content you explicitly submit. You can disconnect an
          account at any time from Connections. Disconnecting removes its stored
          access token; publishing history remains available in your account.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Availability and changes</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Publishing depends on third-party platforms and may be delayed or
          unavailable when those platforms change their services. We may update
          the service and these terms; continued use after an update means you
          accept the updated terms.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Questions</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Contact the service team through the support channel shown in your
          account if you have questions about these terms or your data.
        </p>
      </section>
    </article>
  );
}
