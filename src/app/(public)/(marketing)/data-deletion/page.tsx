export default function DataDeletionPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6">
      <header className="space-y-3">
        <p className="eyebrow">Privacy</p>
        <h1 className="text-4xl font-semibold tracking-[-0.04em]">
          Delete your data
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          You can remove a social connection or request deletion of the data
          received from Facebook.
        </p>
      </header>
      <ol className="list-decimal space-y-4 pl-6 text-sm leading-6 text-muted-foreground">
        <li>
          To remove a connection while keeping your account, sign in and choose
          Disconnect on the Connections page. The stored social access token is
          deleted.
        </li>
        <li>
          You can also remove this app in Facebook Settings under Apps and
          Websites. Facebook will notify us, and we will revoke the affected
          connection.
        </li>
        <li>
          To request deletion of Facebook connection data, submit Facebook's
          data deletion request for this app. Facebook returns a confirmation
          code and a status link. You may also contact support through the
          service to request account and post deletion.
        </li>
      </ol>
      <p className="text-sm leading-6 text-muted-foreground">
        The service stores account details, posts and images you submit,
        publishing history, social account IDs and names, and encrypted access
        tokens for connected accounts. The Facebook deletion callback removes
        Facebook connection records and their tokens. This does not remove
        content already published on the social platform; remove that content
        directly from the platform.
      </p>
    </article>
  );
}
