import Link from 'next/link'
import type { CertificateStatus } from '@/lib/models'

type CertificateHeroProps = {
  status: CertificateStatus
  certificateId: string
  explorerUrl?: string
}

const config: Record<
  CertificateStatus,
  {
    tone: 'positive' | 'warning' | 'neutral'
    eyebrow: string
    title: string
    body: string
  }
> = {
  certificate_matches_chain_record: {
    tone: 'positive',
    eyebrow: 'Chain record present',
    title: "This token's fee split is recorded on-chain.",
    body:
      "The signed certificate hash is paired with a Solana memo transaction. The page below shows the launch-time fee split and the data needed to rerun the hash comparison.",
  },
  certificate_hash_mismatch: {
    tone: 'warning',
    eyebrow: 'Hash mismatch',
    title: 'The certificate does not match the on-chain record.',
    body:
      'The data shown here may have changed after signing. Treat the fee split as informational until the memo comparison is resolved.',
  },
  awaiting_launch: {
    tone: 'neutral',
    eyebrow: 'Awaiting memo',
    title: 'Certificate signed. Awaiting token launch on Bags.',
    body:
      'The launch-time fee split has been prepared. Once the launcher records the memo transaction, this page can show the chain comparison.',
  },
  certificate_not_found: {
    tone: 'warning',
    eyebrow: 'No certificate',
    title: 'No LaunchProof certificate is attached.',
    body:
      'This token has not completed LaunchProof preflight and signing. Any fee split shown elsewhere is not backed by a LaunchProof certificate record.',
  },
}

const toneClass: Record<'positive' | 'warning' | 'neutral', string> = {
  positive:
    'border-emerald-300 bg-[linear-gradient(135deg,#f5fffb_0%,#ffffff_54%,#f1f5f9_100%)] shadow-[0_24px_80px_rgba(15,118,110,0.10)]',
  warning:
    'border-amber-300 bg-[linear-gradient(135deg,#fffaf0_0%,#ffffff_58%,#f8fafc_100%)] shadow-[0_24px_80px_rgba(180,83,9,0.08)]',
  neutral:
    'border-line bg-[linear-gradient(135deg,#ffffff_0%,#f8fafc_100%)] shadow-[0_24px_80px_rgba(17,24,39,0.06)]',
}

const railClass: Record<'positive' | 'warning' | 'neutral', string> = {
  positive: 'bg-emerald-600',
  warning: 'bg-amber-600',
  neutral: 'bg-gray-400',
}

export function CertificateHero({
  status,
  certificateId,
  explorerUrl,
}: CertificateHeroProps) {
  const c = config[status]

  return (
    <section
      className={`relative overflow-hidden rounded-md border p-6 md:p-8 ${toneClass[c.tone]}`}
    >
      <div className={`absolute inset-y-0 left-0 w-1.5 ${railClass[c.tone]}`} />
      <div className="absolute right-6 top-6 hidden font-mono text-[11px] uppercase tracking-[0.28em] text-gray-200 md:block">
        LaunchProof
      </div>
      <div className="pl-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
          {c.eyebrow}
        </p>
        <h2 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight text-ink md:text-4xl">
          {c.title}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-600 md:text-base">
          {c.body}
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link
            href={`/certificate/${certificateId}`}
            className="rounded-md border border-line bg-white px-4 py-2 font-semibold text-ink shadow-sm hover:bg-gray-50"
          >
            View certificate -&gt;
          </Link>
          {explorerUrl ? (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-line bg-white px-4 py-2 font-semibold text-ink shadow-sm hover:bg-gray-50"
            >
              View Solana transaction -&gt;
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}
