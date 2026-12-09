export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6">
      <header className="space-y-3">
        <p className="eyebrow">Legal</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em]">
          Privacy policy
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated December 9, 2026.
        </p>
      </header>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Information we store</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          The service stores your account details, posts and images you submit,
          and publishing history. When you connect LinkedIn or a Facebook Page,
          we store the provider account ID and name and an encrypted access
          token so we can publish only when you ask us to. We do not show those
          tokens in the app.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">How we use it</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          We use account and connection information to provide the service,
          publish your selected content to the connected account, show execution
          history, protect accounts, and respond to support requests. We do not
          publish a post until you submit a publish request.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Retention and deletion</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          You can disconnect a social account from Connections; its stored token
          is then deleted. You can also request deletion of Facebook connection
          data through our{" "}
          <a className="text-link underline" href="/data-deletion">
            data deletion page
          </a>
          . Account and post data can be deleted by contacting support through
          the service.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Security</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Social access tokens are encrypted at rest and access is restricted to
          the service processes that need them to verify a connection or publish
          a requested post.
        </p>
      </section>
    </article>
  );
}
