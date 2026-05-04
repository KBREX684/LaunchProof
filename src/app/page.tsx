import Link from 'next/link'

const steps = [
  {
    n: '1',
    title: 'Preflight',
    body: 'Add fee recipients and BPS. LaunchProof checks the configuration like a co-pilot — not a form validator.',
  },
  {
    n: '2',
    title: 'Sign on-chain',
    body: 'The validated config is hashed into a certificate. The launcher signs it via a Solana memo transaction.',
  },
  {
    n: '3',
    title: 'Verify, anytime',
    body: 'Anyone can recompute the hash, fetch the on-chain memo, and confirm the certificate has not changed.',
  },
]

const certCards = [
  {
    title: 'Local hash',
    body: 'Computed from the certificate JSON in your browser.',
  },
  {
    title: 'On-chain memo',
    body: 'A Solana transaction recorded at launch time.',
  },
  {
    title: 'Match',
    body: 'Same hash means the configuration has not been altered.',
  },
]

export default function HomePage() {
  return (
    <main className="space-y-20 pb-12">
      {/* 1. Hero */}
      <section className="pt-6 md:pt-12">
        <div className="max-w-3xl space-y-6">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            For every Bags token · Built on Solana
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-ink md:text-5xl">
            Proof before launch.{' '}
            <span className="text-gray-500">Trust after trade.</span>
          </h1>
          <p className="max-w-2xl text-base leading-7 text-gray-600 md:text-lg">
            LaunchProof records every Bags token&apos;s fee split on Solana
            before launch.
          </p>
          <p className="max-w-2xl text-base leading-7 text-gray-600 md:text-lg">
            After trading begins, anyone can verify the original
            configuration on-chain &mdash; without trusting us.
          </p>
          <p className="text-sm font-medium text-ink">
            A launch-time integrity layer for Bags fee sharing. Not a
            dashboard.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/preflight"
              className="rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Try Preflight →
            </Link>
            <Link
              href="/proof/demo-proof-1"
              className="rounded-md border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gray-50"
            >
              See a sample FeeProof page
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Problem */}
      <section className="border-t border-line pt-12">
        <div className="max-w-3xl space-y-5">
          <h2 className="text-2xl font-semibold text-ink md:text-3xl">
            The launch moment is fragile.
          </h2>
          <p className="text-base leading-7 text-gray-600">
            On Bags, launchers can route trading fees to creators,
            collaborators, or wallets. But before trading starts, no one
            outside the launcher can confirm what was actually configured.
          </p>
          <p className="text-base leading-7 text-gray-600">
            Wallets get mistyped. BPS splits change between draft and launch.
            Post-launch fee data alone cannot prove launch-time intent.
          </p>
          <ul className="space-y-2 pt-2 text-sm text-gray-700">
            <li className="flex gap-3">
              <span aria-hidden className="text-gray-400">
                —
              </span>
              Recipients entered by hand can be wrong.
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="text-gray-400">
                —
              </span>
              Splits can be valid in form but wrong in intent.
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="text-gray-400">
                —
              </span>
              Once trading starts, the original config is invisible.
            </li>
          </ul>
        </div>
      </section>

      {/* 3. How it works */}
      <section className="border-t border-line pt-12">
        <h2 className="text-2xl font-semibold text-ink md:text-3xl">
          How LaunchProof works
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.n}
              className="rounded-lg border border-line bg-white p-6"
            >
              <p className="font-mono text-xs text-gray-400">Step {step.n}</p>
              <h3 className="mt-2 text-base font-semibold text-ink">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Certificate explainer */}
      <section className="border-t border-line pt-12">
        <div className="max-w-3xl space-y-5">
          <h2 className="text-2xl font-semibold text-ink md:text-3xl">
            What you&apos;re actually getting
          </h2>
          <p className="text-base leading-7 text-gray-600">
            A LaunchProof Certificate is a snapshot of the fee split at launch
            time, signed by the launcher&apos;s wallet, with its hash recorded
            in a Solana memo transaction.
          </p>
          <p className="text-base leading-7 text-gray-600">
            It is not a database checkmark. It is a comparison anyone can run
            themselves, against a record that exists on a public blockchain.
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {certCards.map((card) => (
            <div
              key={card.title}
              className="rounded-lg border border-line bg-white p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {card.title}
              </p>
              <p className="mt-3 text-sm leading-6 text-gray-700">
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. FeeProof Page preview */}
      <section className="border-t border-line pt-12">
        <div className="max-w-3xl space-y-5">
          <h2 className="text-2xl font-semibold text-ink md:text-3xl">
            Every certificate gets a public proof page
          </h2>
          <p className="text-base leading-7 text-gray-600">
            The FeeProof page shows the launch-time fee split, the certificate
            hash, the Solana memo transaction, and recent Bags fee activity
            — all on one page, readable in 10 seconds.
          </p>
          <div>
            <Link
              href="/proof/demo-proof-1"
              className="inline-block rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50"
            >
              See a sample FeeProof page →
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Directory */}
      <section className="border-t border-line pt-12">
        <div className="max-w-3xl space-y-5">
          <h2 className="text-2xl font-semibold text-ink md:text-3xl">
            A public list, not a leaderboard
          </h2>
          <p className="text-base leading-7 text-gray-600">
            Every signed certificate appears in the LaunchProof Directory in
            chronological order. No ranking, no fees-collected sort, no
            featured slots. Just a list of tokens that recorded their fee
            split on-chain before launching.
          </p>
          <div>
            <Link
              href="/directory"
              className="inline-block rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50"
            >
              Open Directory →
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Closing CTA */}
      <section className="rounded-lg border border-line bg-white p-8 md:p-10">
        <div className="max-w-2xl space-y-4">
          <h2 className="text-2xl font-semibold text-ink md:text-3xl">
            Ready to LaunchProof your token?
          </h2>
          <p className="text-base leading-7 text-gray-600">
            Run a preflight check. Sign one Solana memo. Get a public FeeProof
            page.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/preflight"
              className="rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Start Preflight →
            </Link>
            <Link
              href="/directory"
              className="rounded-md border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gray-50"
            >
              Browse Directory
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Footer disclaimer */}
      <footer className="border-t border-line pt-6 text-xs leading-5 text-gray-500">
        <p className="max-w-3xl">
          LaunchProof records the launcher&apos;s stated fee split intent at
          the time of signing. It does not enforce, guarantee, or audit fee
          payments made through Bags. Recipient identities are self-reported
          by the launcher. LaunchProof does not verify ownership, endorse
          tokens, or provide financial advice.
        </p>
        <p className="mt-3 max-w-3xl">
          We are not affiliated with or endorsed by Bags.
        </p>
      </footer>
    </main>
  )
}
