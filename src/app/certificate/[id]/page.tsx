import { notFound } from 'next/navigation'
import { MemoActionPanel } from '@/components/memo-action-panel'
import { RecipientTable } from '@/components/recipient-table'
import { StatusPill } from '@/components/status-pill'
import {
  getCertificateRecord,
  getMemoRecordByCertificateId,
} from '@/lib/certificate-store'

type PageProps = {
  params: Promise<{ id: string }>
}

export default async function CertificatePage({ params }: PageProps) {
  const { id } = await params
  const certificateRecord = getCertificateRecord(id)

  if (!certificateRecord) {
    notFound()
  }

  const { certificate, certificateHash } = certificateRecord
  const memoRecord = getMemoRecordByCertificateId(certificate.id)

  return (
    <main className="space-y-6">
      <section className="rounded-lg border border-line bg-white p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Certificate</p>
            <h1 className="mt-1 text-2xl font-semibold text-ink">
              {certificate.projectName}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              A snapshot of your fee split, signed and recorded on Solana.
            </p>
          </div>
          <StatusPill status={certificate.preflight.status} />
        </div>

        <dl className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase text-gray-500">
              Certificate hash
            </dt>
            <dd className="mt-2 break-all rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-700">
              {certificateHash}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-gray-500">
              Bags intent hash
            </dt>
            <dd className="mt-2 break-all rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-700">
              {certificate.bagsLaunchIntentHash}
            </dd>
          </div>
        </dl>

        {certificate.bagsLaunchIntentUrl ? (
          <div className="mt-5 rounded-md border border-line bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase text-gray-500">
              Bags launch intent
            </p>
            <a
              className="mt-2 block break-all font-mono text-xs font-semibold text-ink underline"
              href={certificate.bagsLaunchIntentUrl}
              target="_blank"
              rel="noreferrer"
            >
              {certificate.bagsLaunchIntentUrl}
            </a>
            <p className="mt-3 text-sm text-gray-600">
              LaunchProof only builds the Bags intent URL; Bags remains the
              launch surface and execution layer.
            </p>
          </div>
        ) : null}
      </section>

      <section className="rounded-lg border border-line bg-white p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">Certificate JSON</h2>
            <p className="mt-2 text-sm text-gray-600">
              This is the standard JSON document for third-party inspection.
              Hashing still uses canonical serialization.
            </p>
          </div>
          <a
            className="w-fit rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-gray-50"
            href={`/api/certificates/${certificate.id}/json`}
            download={`launchproof-${certificate.id}.json`}
          >
            Download certificate JSON
          </a>
        </div>
        <pre className="mt-4 max-h-96 overflow-auto rounded-md bg-gray-950 p-4 text-xs leading-5 text-gray-100">
          {JSON.stringify(certificate, null, 2)}
        </pre>
      </section>

      <section className="rounded-lg border border-line bg-white p-6">
        <h2 className="text-lg font-semibold text-ink">Fee recipients</h2>
        <RecipientTable recipients={certificate.feeRecipients} />
      </section>

      <MemoActionPanel
        certificate={certificate}
        certificateHash={certificateHash}
        memoRecord={memoRecord}
      />
    </main>
  )
}
