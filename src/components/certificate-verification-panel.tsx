'use client'

import { forwardRef, useCallback, useImperativeHandle, useState } from 'react'
import { solanaExplorerUrl } from '@/lib/solana-memo'

type VerificationStep = {
  id: string
  label: string
  status: 'pending' | 'passed' | 'failed'
}

export type VerificationResult = {
  status: string
  localHash: string | null
  chainHash: string | null
  memoSignerWallet: string | null
  certificateSignerWallet: string | null
  signerMatches: boolean
  explorerUrl: string | null
  steps: VerificationStep[]
  reason?: string
}

export type CertificateVerificationHandle = {
  verify: (signature?: string) => Promise<void>
}

type CertificateVerificationPanelProps = {
  certificateId: string
  signature?: string
  explorerUrl?: string
  title?: string
  buttonLabel?: string
  initialResult?: VerificationResult | null
}

const idleSteps: VerificationStep[] = [
  {
    id: 'fetch_rpc',
    label: 'Fetch transaction from Solana RPC',
    status: 'pending',
  },
  { id: 'parse_memo', label: 'Parse LaunchProof memo', status: 'pending' },
  {
    id: 'compare_hash',
    label: 'Compare local hash with chain hash',
    status: 'pending',
  },
  {
    id: 'compare_signer',
    label: 'Compare memo signer with certificate signer',
    status: 'pending',
  },
]

function shortValue(value?: string | null) {
  if (!value) {
    return 'Pending'
  }

  if (value.length <= 18) {
    return value
  }

  return `${value.slice(0, 10)}...${value.slice(-8)}`
}

function statusClass(status: VerificationStep['status']) {
  if (status === 'passed') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }

  if (status === 'failed') {
    return 'border-red-200 bg-red-50 text-red-700'
  }

  return 'border-gray-200 bg-gray-50 text-gray-500'
}

export const CertificateVerificationPanel = forwardRef<
  CertificateVerificationHandle,
  CertificateVerificationPanelProps
>(function CertificateVerificationPanel(
  {
    certificateId,
    signature,
    explorerUrl,
    title = 'On-chain certificate verification',
    buttonLabel = 'Verify from Solana RPC',
    initialResult = null,
  },
  ref,
) {
  const [result, setResult] = useState<VerificationResult | null>(initialResult)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const verify = useCallback(
    async (signatureOverride?: string) => {
      const signatureToVerify = signatureOverride ?? signature

      if (!signatureToVerify) {
        setResult(null)
        setError('Awaiting memo transaction signature.')
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(
          `/api/certificates/${certificateId}/verify?signature=${encodeURIComponent(
            signatureToVerify,
          )}`,
        )
        const json = (await response.json()) as VerificationResult
        setResult(json)

        if (!response.ok && json.reason) {
          setError(json.reason)
        }
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Verification request failed.',
        )
      } finally {
        setIsLoading(false)
      }
    },
    [certificateId, signature],
  )

  useImperativeHandle(ref, () => ({ verify }), [verify])

  const steps = result?.steps ?? idleSteps
  const finalStatus = result?.status.replaceAll('_', ' ') ?? 'Awaiting check'
  const isMatch = result?.status === 'certificate_matches_chain_record'
  const visibleExplorerUrl =
    result?.explorerUrl ?? explorerUrl ?? (signature ? solanaExplorerUrl(signature) : null)

  return (
    <section className="rounded-md border border-line bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
            LaunchProof recomputes the certificate hash locally, reads the memo
            transaction from Solana RPC, and compares both hash and signer.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void verify()}
          disabled={!signature || isLoading}
          className="w-fit rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Verifying...' : buttonLabel}
        </button>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-4">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={`rounded-md border p-3 ${statusClass(step.status)} ${
              isLoading ? 'animate-pulse' : ''
            }`}
          >
            <p className="text-xs font-semibold uppercase">
              Step {index + 1}
            </p>
            <p className="mt-2 text-sm font-medium">{step.label}</p>
            <p className="mt-2 text-xs uppercase">{step.status}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="rounded-md bg-gray-50 p-3">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Local hash
          </p>
          <p className="mt-2 break-all font-mono text-xs text-gray-700">
            {shortValue(result?.localHash)}
          </p>
        </div>
        <div className="rounded-md bg-gray-50 p-3">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Chain hash
          </p>
          <p className="mt-2 break-all font-mono text-xs text-gray-700">
            {shortValue(result?.chainHash)}
          </p>
        </div>
        <div className="rounded-md bg-gray-50 p-3">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Signer match
          </p>
          <p className="mt-2 text-sm font-medium text-gray-700">
            {result ? (result.signerMatches ? 'Matches' : 'Mismatch') : 'Pending'}
          </p>
        </div>
      </div>

      <div
        className={`mt-5 rounded-md border p-4 ${
          result
            ? isMatch
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
            : 'border-gray-200 bg-gray-50 text-gray-700'
        }`}
      >
        <p className="text-sm font-semibold">{finalStatus}</p>
        {error ? <p className="mt-2 text-sm">{error}</p> : null}
        {visibleExplorerUrl ? (
          <a
            className="mt-3 inline-flex text-sm font-semibold underline"
            href={visibleExplorerUrl}
            target="_blank"
            rel="noreferrer"
          >
            View memo transaction on Solana Explorer
          </a>
        ) : (
          <p className="mt-2 text-sm">Awaiting memo transaction.</p>
        )}
      </div>
    </section>
  )
})
