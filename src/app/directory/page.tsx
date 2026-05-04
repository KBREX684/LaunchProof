import Link from 'next/link'
import { StatusPill } from '@/components/status-pill'
import { getCertificateRecord } from '@/lib/certificate-store'
import { listFeeProofPages } from '@/lib/mock-data'

function timeAgo(iso: string) {
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return iso.slice(0, 10)
  const diffMs = Date.now() - ts
  const min = Math.floor(diffMs / 60_000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const d = Math.floor(hr / 24)
  if (d < 30) return `${d}d ago`
  return iso.slice(0, 10)
}

type Entry = {
  proofId: string
  certificateId: string
  projectName: string
  ticker?: string
  status: string
  recipientCount: number
  timestamp: string
}

function buildEntries(): Entry[] {
  const proofs = listFeeProofPages()
  const entries: Entry[] = []
  for (const proof of proofs) {
    const record = getCertificateRecord(proof.certificateId)
    if (!record) continue
    const { certificate } = record
    entries.push({
      proofId: proof.id,
      certificateId: certificate.id,
      projectName: certificate.projectName,
      ticker: proof.ticker,
      status: proof.certificateStatus,
      recipientCount: certificate.feeRecipients.length,
      timestamp: certificate.timestamp,
    })
  }
  // newest first, capped at 50 (§23.8 — no pagination beyond hard limit)
  entries.sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  )
  return entries.slice(0, 50)
}

export default function DirectoryPage() {
  const entries = buildEntries()

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2 border-b border-line pb-6">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          Directory
        </p>
        <h1 className="text-2xl font-semibold text-ink md:text-3xl">
          LaunchProofed tokens
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-gray-600">
          Tokens that recorded their fee split on-chain before launching on
          Bags. Listed in order of most recent certificate.
        </p>
      </header>

      {entries.length === 0 ? (
        <section className="rounded-lg border border-dashed border-line bg-white p-10 text-center">
          <p className="text-base font-medium text-ink">
            No LaunchProofed tokens yet.
          </p>
          <p className="mt-2 text-sm text-gray-600">
            The first launcher to sign a certificate will appear here.
          </p>
          <Link
            href="/preflight"
            className="mt-5 inline-block rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50"
          >
            Open Preflight →
          </Link>
        </section>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {entries.map((entry) => (
            <li key={entry.proofId}>
              <Link
                href={`/proof/${entry.proofId}`}
                className="flex flex-col gap-3 p-5 transition hover:bg-gray-50 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-base font-semibold text-ink">
                      {entry.projectName}
                    </span>
                    {entry.ticker ? (
                      <span className="text-sm font-medium text-gray-500">
                        ({entry.ticker})
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-gray-500">
                    LaunchProofed {timeAgo(entry.timestamp)} ·{' '}
                    {entry.recipientCount} fee{' '}
                    {entry.recipientCount === 1 ? 'recipient' : 'recipients'}
                  </p>
                </div>
                <div className="flex items-center md:flex-none">
                  <StatusPill status={entry.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <footer className="border-t border-line pt-5 text-xs leading-5 text-gray-500">
        <p>
          The Directory lists every token whose launcher signed a LaunchProof
          certificate. Order is by certificate timestamp only. LaunchProof does
          not rank tokens, evaluate fee performance, or endorse any project
          listed here.
        </p>
      </footer>
    </main>
  )
}
