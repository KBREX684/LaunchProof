'use client'

import { useWallet } from '@solana/wallet-adapter-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import type { FeeShareRecipient, PreflightCheck } from '@/lib/models'

const SAMPLE_WALLET = 'AHJZHQdMr7qFuxKN4j5gzTHs5jmYWrc5yCh8q86wErKs'
const SAMPLE_RECIPIENT_WALLET =
  'XKdU6j2Q7ZVRrteEhUyQURJaE9agpeo1xaz1H8WqUSt'

type FormRecipient = {
  id: string
  type: 'twitter' | 'wallet'
  input: string
  bps: string
}

type RepairSuggestion = {
  message: string
  recipients: Array<{
    id?: string
    type: string
    input: string
    bps?: number
  }>
}

type PreflightResponse = {
  ok?: boolean
  normalizedRecipients?: Array<{
    id: string
    type: 'twitter' | 'wallet'
    input: string
    username?: string
    wallet?: string
    claimAuthority?: string
    bps?: number
    resolveStatus: string
    resolveSource?: string
  }>
  blockedRecipients?: Array<{
    id: string
    input: string
    reason: string
  }>
  resolvedCertificateRecipients?: FeeShareRecipient[]
  bagsFeeShare?: unknown[]
  resolvedFeeShareConfig?: unknown[]
  preflight?: {
    status: string
    checks: PreflightCheck[]
  }
  canCreateCertificate?: boolean
  repairSuggestion?: RepairSuggestion
  launchIntentUrl?: string
  launchIntentHash?: string
  error?: string
  issues?: unknown
}

function shortValue(value?: string) {
  if (!value) {
    return 'Pending'
  }

  if (value.length <= 20) {
    return value
  }

  return `${value.slice(0, 10)}...${value.slice(-8)}`
}

function statusClasses(passed: boolean) {
  return passed
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
    : 'border-red-200 bg-red-50 text-red-800'
}

function checkClasses(check: PreflightCheck) {
  if (check.passed) {
    return statusClasses(true)
  }

  if (check.severity === 'warning') {
    return 'border-amber-200 bg-amber-50 text-amber-800'
  }

  return statusClasses(false)
}

function checkBadgeLabel(check: PreflightCheck) {
  if (check.passed) {
    return 'passed'
  }

  return check.severity
}

function parseBps(value: string) {
  const trimmed = value.trim()

  if (!trimmed) {
    return undefined
  }

  const parsed = Number(trimmed)
  return Number.isInteger(parsed) ? parsed : undefined
}

export function PreflightDemo() {
  const router = useRouter()
  const { publicKey } = useWallet()
  const wallet = publicKey?.toBase58()
  const [tokenName, setTokenName] = useState('LaunchProof Demo Token')
  const [tokenTicker, setTokenTicker] = useState('LPD')
  const [creatorWallet, setCreatorWallet] = useState(SAMPLE_WALLET)
  const [recipients, setRecipients] = useState<FormRecipient[]>([
    {
      id: 'recipient-1',
      type: 'wallet',
      input: SAMPLE_WALLET,
      bps: '6000',
    },
    {
      id: 'recipient-2',
      type: 'wallet',
      input: SAMPLE_RECIPIENT_WALLET,
      bps: '4000',
    },
  ])
  const [result, setResult] = useState<PreflightResponse | null>(null)
  const [message, setMessage] = useState('Run preflight before creating a certificate.')
  const [isLoading, setIsLoading] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  const payload = useMemo(
    () => ({
      launch: {
        tokenName,
        tokenTicker,
        creatorWallet,
      },
      recipients: recipients.map((recipient) => ({
        id: recipient.id,
        type: recipient.type,
        input: recipient.input,
        bps: parseBps(recipient.bps),
      })),
    }),
    [creatorWallet, recipients, tokenName, tokenTicker],
  )

  function updateRecipient(
    id: string,
    patch: Partial<Omit<FormRecipient, 'id'>>,
  ) {
    setRecipients((current) =>
      current.map((recipient) =>
        recipient.id === id ? { ...recipient, ...patch } : recipient,
      ),
    )
  }

  function addRecipient(type: FormRecipient['type']) {
    const id = `recipient-${Date.now()}`
    setRecipients((current) => [
      ...current,
      {
        id,
        type,
        input: type === 'twitter' ? '@alice' : '',
        bps: '',
      },
    ])
  }

  function removeRecipient(id: string) {
    setRecipients((current) =>
      current.length === 1
        ? current
        : current.filter((recipient) => recipient.id !== id),
    )
  }

  async function runPreflight() {
    setIsLoading(true)
    setMessage('Resolving recipients and generating Bags intent...')

    try {
      const response = await fetch('/api/preflight', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await response.json()) as PreflightResponse
      setResult(json)
      setMessage(
        json.canCreateCertificate
          ? 'Preflight passed. Certificate can be created.'
          : json.error ?? 'Preflight failed. Review checks below.',
      )
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Preflight failed.')
    } finally {
      setIsLoading(false)
    }
  }

  function applyBpsRepair() {
    if (!result?.repairSuggestion) {
      return
    }

    setRecipients((current) =>
      current.map((recipient, index) => ({
        ...recipient,
        bps:
          result.repairSuggestion?.recipients[index]?.bps?.toString() ??
          recipient.bps,
      })),
    )
    setMessage(result.repairSuggestion.message)
  }

  function openLaunchIntent() {
    if (result?.launchIntentUrl) {
      window.open(result.launchIntentUrl, '_blank', 'noopener,noreferrer')
    }
  }

  async function createCertificate() {
    setIsCreating(true)
    setMessage('Creating certificate from the same server-side preflight rules...')

    try {
      const response = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          projectName: tokenName,
          ...payload,
        }),
      })
      const json = await response.json()

      if (!response.ok) {
        setResult(json as PreflightResponse)
        throw new Error(
          json.error ?? 'Certificate creation failed because preflight failed.',
        )
      }

      const certificateId = json.certificate?.certificate?.id

      if (!certificateId) {
        throw new Error('Certificate response did not include an id.')
      }

      router.push(`/certificate/${certificateId}`)
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Certificate creation failed.',
      )
    } finally {
      setIsCreating(false)
    }
  }

  const canOpenIntent = Boolean(result?.launchIntentUrl)
  const canCreate = Boolean(result?.canCreateCertificate)
  const preflightChecks = result?.preflight?.checks ?? []
  const blockedRecipients = result?.blockedRecipients ?? []
  const normalizedRecipients = result?.normalizedRecipients ?? []
  const bagsFeeShare = result?.bagsFeeShare ?? []
  const resolvedFeeShareConfig = result?.resolvedFeeShareConfig ?? []
  const hasResultWithoutPreflight = Boolean(result && !result.preflight)

  return (
    <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-4">
        <div className="rounded-lg border border-line bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Launch input</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              Token name
              <input
                value={tokenName}
                onChange={(event) => setTokenName(event.target.value)}
                className="mt-2 w-full rounded-md border border-line px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Token ticker
              <input
                value={tokenTicker}
                onChange={(event) => setTokenTicker(event.target.value)}
                className="mt-2 w-full rounded-md border border-line px-3 py-2 text-sm uppercase"
              />
            </label>
          </div>
          <label className="mt-4 block text-sm font-medium text-gray-700">
            Creator wallet
            <input
              value={creatorWallet}
              onChange={(event) => setCreatorWallet(event.target.value)}
              className="mt-2 w-full rounded-md border border-line px-3 py-2 font-mono text-xs"
            />
          </label>
          {wallet ? (
            <button
              type="button"
              onClick={() => setCreatorWallet(wallet)}
              className="mt-3 rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-gray-50"
            >
              Use connected wallet
            </button>
          ) : null}
        </div>

        <div className="rounded-lg border border-line bg-white p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="text-lg font-semibold text-ink">Recipients</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => addRecipient('twitter')}
                className="rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-gray-50"
              >
                Add Twitter
              </button>
              <button
                type="button"
                onClick={() => addRecipient('wallet')}
                className="rounded-md border border-line px-3 py-2 text-sm font-semibold text-ink hover:bg-gray-50"
              >
                Add wallet
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {recipients.map((recipient) => (
              <div
                key={recipient.id}
                className="grid gap-3 rounded-md border border-line p-3 md:grid-cols-[130px_1fr_110px_auto]"
              >
                <select
                  value={recipient.type}
                  onChange={(event) =>
                    updateRecipient(recipient.id, {
                      type: event.target.value as FormRecipient['type'],
                    })
                  }
                  className="rounded-md border border-line px-3 py-2 text-sm"
                >
                  <option value="twitter">Twitter</option>
                  <option value="wallet">Wallet</option>
                </select>
                <input
                  value={recipient.input}
                  onChange={(event) =>
                    updateRecipient(recipient.id, {
                      input: event.target.value,
                    })
                  }
                  placeholder={recipient.type === 'twitter' ? '@handle' : 'Solana wallet'}
                  className="rounded-md border border-line px-3 py-2 text-sm"
                />
                <input
                  value={recipient.bps}
                  onChange={(event) =>
                    updateRecipient(recipient.id, {
                      bps: event.target.value,
                    })
                  }
                  inputMode="numeric"
                  placeholder="BPS"
                  className="rounded-md border border-line px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeRecipient(recipient.id)}
                  className="rounded-md border border-line px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={runPreflight}
              disabled={isLoading}
              className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? 'Checking...' : 'Run Preflight'}
            </button>
            <button
              type="button"
              onClick={applyBpsRepair}
              disabled={!result?.repairSuggestion}
              className="rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              Fix BPS
            </button>
            <button
              type="button"
              onClick={createCertificate}
              disabled={!canCreate || isCreating}
              className="rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Certificate'}
            </button>
            <button
              type="button"
              onClick={openLaunchIntent}
              disabled={!canOpenIntent}
              className="rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              Open Bags Intent
            </button>
          </div>
          <p className="mt-4 text-sm text-gray-600">{message}</p>
        </div>

        <div className="rounded-lg border border-line bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Bags intent</h2>
          <dl className="mt-4 space-y-3">
            <div>
              <dt className="text-xs font-semibold uppercase text-gray-500">
                Launch intent hash
              </dt>
              <dd className="mt-2 break-all rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-700">
                {result?.launchIntentHash ?? 'Pending passing preflight'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-gray-500">
                Launch intent URL
              </dt>
              <dd className="mt-2 break-all rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-700">
                {result?.launchIntentUrl ?? 'Pending passing preflight'}
              </dd>
            </div>
          </dl>
          <pre className="mt-4 max-h-72 overflow-auto rounded-md bg-gray-950 p-4 text-xs leading-5 text-gray-100">
            {JSON.stringify(
              {
                bagsLaunchUrlParams: {
                  feeShare: bagsFeeShare,
                },
                launchProofResolvedConfig: resolvedFeeShareConfig,
              },
              null,
              2,
            )}
          </pre>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg border border-line bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Preflight checks</h2>
          <div className="mt-4 space-y-2">
            {hasResultWithoutPreflight ? (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <p className="font-semibold">
                  {result?.error ?? 'Preflight request failed.'}
                </p>
                {result?.issues ? (
                  <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs">
                    {JSON.stringify(result.issues, null, 2)}
                  </pre>
                ) : null}
              </div>
            ) : null}
            {preflightChecks.map((check) => (
              <div
                key={check.code}
                className={`rounded-md border p-3 ${checkClasses(check)}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">{check.label}</p>
                  <span className="text-xs uppercase">{checkBadgeLabel(check)}</span>
                </div>
                <p className="mt-1 text-sm">{check.message}</p>
              </div>
            ))}
            {!result ? (
              <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-600">
                Checks will appear after the first preflight run.
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-white p-6">
          <h2 className="text-lg font-semibold text-ink">Resolved recipients</h2>
          {blockedRecipients.length ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <p className="font-semibold">Blocked recipients</p>
              <ul className="mt-2 space-y-1">
                {blockedRecipients.map((recipient) => (
                  <li key={recipient.id}>
                    {recipient.input}: {recipient.reason}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mt-4 space-y-3">
            {normalizedRecipients.map((recipient) => (
              <div
                key={recipient.id}
                className="rounded-md border border-line p-3 text-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold text-ink">{recipient.input}</span>
                  <span className="text-gray-500">{recipient.bps ?? 'No BPS'}</span>
                </div>
                <p className="mt-2 font-mono text-xs text-gray-700">
                  {shortValue(recipient.wallet)}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  {recipient.resolveStatus} via {recipient.resolveSource ?? 'unknown'}
                </p>
              </div>
            ))}
            {!result ? (
              <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-600">
                Wallet resolution output will appear here.
              </p>
            ) : null}
          </div>
        </div>

      </div>
    </section>
  )
}
