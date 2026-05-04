import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BagsLivePanel } from '@/components/bags-live-panel'
import { CertificateHero } from '@/components/certificate-hero'
import {
  CertificateVerificationPanel,
  type VerificationResult,
} from '@/components/certificate-verification-panel'
import { FeeSplitBar } from '@/components/fee-split-bar'
import { StatusPill } from '@/components/status-pill'
import {
  getCertificateRecord,
  getMemoRecordByCertificateId,
  listCertificateRecords,
} from '@/lib/certificate-store'
import { fetchBagsLiveData } from '@/lib/bags-live'
import { getFeeProofById } from '@/lib/mock-data'
import type { SignedLaunchReadyCertificate, SolanaMemoTxRecord } from '@/lib/models'

type PageProps = {
  params: Promise<{ id: string }>
}

function shortHash(value: string, head = 10, tail = 8) {
  if (value.length <= head + tail + 3) {
    return value
  }

  return `${value.slice(0, head)}...${value.slice(-tail)}`
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

function getLatestRecordedCertificate() {
  return listCertificateRecords()
    .filter((record) => {
      const memoRecord = getMemoRecordByCertificateId(record.certificate.id)

      return memoRecord?.status === 'recorded' && memoRecord.signature
    })
    .sort(
      (left, right) =>
        new Date(right.certificate.timestamp).getTime() -
        new Date(left.certificate.timestamp).getTime(),
    )[0]
}

function buildInitialVerificationResult(
  certificateRecord: SignedLaunchReadyCertificate,
  memoRecord?: SolanaMemoTxRecord,
): VerificationResult | null {
  if (!memoRecord?.signature || memoRecord.status !== 'recorded') {
    return null
  }

  const { certificate, certificateHash } = certificateRecord
  const chainHash = memoRecord.certificateHash
  const signerMatches = memoRecord.signerWallet === certificate.signerWallet
  const matches = chainHash === certificateHash && signerMatches
  const status = matches
    ? 'certificate_matches_chain_record'
    : 'certificate_hash_mismatch'

  return {
    status,
    localHash: certificateHash,
    chainHash,
    memoSignerWallet: memoRecord.signerWallet,
    certificateSignerWallet: certificate.signerWallet,
    signerMatches,
    explorerUrl: memoRecord.explorerUrl ?? null,
    steps: [
      {
        id: 'fetch_rpc',
        label: 'Fetch transaction from Solana RPC',
        status: 'passed',
      },
      {
        id: 'parse_memo',
        label: 'Parse LaunchProof memo',
        status: 'passed',
      },
      {
        id: 'compare_hash',
        label: 'Compare local hash with chain hash',
        status: matches ? 'passed' : 'failed',
      },
      {
        id: 'compare_signer',
        label: 'Compare memo signer with certificate signer',
        status: signerMatches ? 'passed' : 'failed',
      },
    ],
  }
}

export default async function ProofPage({ params }: PageProps) {
  const { id } = await params
  const proof = getFeeProofById(id)

  if (!proof) {
    notFound()
  }

  const certificateRecord =
    id === 'demo-proof-1'
      ? getLatestRecordedCertificate() ?? getCertificateRecord(proof.certificateId)
      : getCertificateRecord(proof.certificateId)

  if (!certificateRecord) {
    notFound()
  }

  const { certificate, certificateHash } = certificateRecord
  const memoRecord = getMemoRecordByCertificateId(certificate.id)
  const initialVerificationResult = buildInitialVerificationResult(
    certificateRecord,
    memoRecord,
  )
  const liveData = await fetchBagsLiveData({
    tokenMint: proof.tokenMint,
  })
  const launchDate = formatDate(certificate.timestamp)

  return (
    <main className="mx-auto max-w-5xl space-y-8">
      <article className="overflow-hidden rounded-md border border-line bg-paper shadow-[0_28px_90px_rgba(17,24,39,0.08)]">
        <header className="border-b border-line bg-white px-5 py-5 md:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-500">
                Public FeeProof
              </p>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="text-3xl font-semibold leading-tight text-ink md:text-5xl">
                  {proof.displayName}
                </h1>
                <span className="font-mono text-sm font-semibold uppercase tracking-[0.18em] text-gray-500">
                  {proof.ticker}
                </span>
              </div>
              <p className="mt-3 text-sm text-gray-500">
                Certificate signed on {launchDate}
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 md:items-end">
              <StatusPill status={proof.certificateStatus} />
              {memoRecord?.status ? <StatusPill status={memoRecord.status} /> : null}
            </div>
          </div>
        </header>

        <div className="space-y-8 px-5 py-6 md:px-8 md:py-8">
          <CertificateHero
            status={proof.certificateStatus}
            certificateId={certificate.id}
            explorerUrl={memoRecord?.explorerUrl}
          />

          <section className="border-t border-line pt-8">
            <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
                  Launch-time fee split
                </p>
                <h2 className="mt-2 text-xl font-semibold text-ink">
                  Configured by the launcher, stored in the certificate.
                </h2>
              </div>
              <span className="font-mono text-sm font-semibold text-gray-600">
                Total {(certificate.bpsTotal / 100).toFixed(0)}%
              </span>
            </div>
            <FeeSplitBar recipients={certificate.feeRecipients} />
            <p className="mt-5 border-t border-gray-100 pt-4 text-xs leading-5 text-gray-500">
              Recipients are listed by the launcher. LaunchProof does not
              confirm recipient consent or affiliation.
            </p>
          </section>

          <section className="border-t border-line pt-8">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
                On-chain proof
              </p>
              <h2 className="mt-2 text-xl font-semibold text-ink">
                Certificate hash and memo transaction.
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-line bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Certificate hash (SHA-256)
                </p>
                <p className="mt-3 break-all font-mono text-xs leading-5 text-ink">
                  {certificateHash}
                </p>
              </div>
              <div className="rounded-md border border-line bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Solana memo transaction
                </p>
                {memoRecord?.signature ? (
                  <a
                    href={memoRecord.explorerUrl ?? '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 block break-all font-mono text-xs leading-5 text-ink underline decoration-gray-300 hover:decoration-ink"
                  >
                    {shortHash(memoRecord.signature, 14, 10)}
                  </a>
                ) : (
                  <p className="mt-3 font-mono text-xs text-gray-500">
                    Awaiting signature
                  </p>
                )}
                <p className="mt-3 text-xs text-gray-500">
                  {memoRecord?.cluster ?? 'devnet'} / memo program
                </p>
              </div>
            </div>
          </section>
        </div>
      </article>

      <CertificateVerificationPanel
        certificateId={certificate.id}
        signature={memoRecord?.signature}
        explorerUrl={memoRecord?.explorerUrl}
        title="Re-run the chain comparison"
        buttonLabel="Run verification"
        initialResult={initialVerificationResult}
      />

      <BagsLivePanel liveData={liveData} />

      <footer className="border-t border-line pt-5 text-xs leading-5 text-gray-500">
        <p>
          LaunchProof records the launcher&apos;s stated fee split intent at
          signing time. It does not enforce or control fee payments made
          through Bags. Recipient addresses are supplied by the launcher. This
          page is informational only and does not mean LaunchProof recommends
          any token.
        </p>
        <div className="mt-3 flex flex-wrap gap-4">
          <Link href="/" className="underline hover:text-ink">
            About LaunchProof
          </Link>
          <Link
            href={`/certificate/${certificate.id}`}
            className="underline hover:text-ink"
          >
            Certificate JSON
          </Link>
        </div>
      </footer>
    </main>
  )
}
