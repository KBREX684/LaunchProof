type StatusPillProps = {
  status: string
}

const positive = new Set([
  'preflight_passed',
  'certificate_matches_chain_record',
  'recorded',
])

const negative = new Set(['preflight_failed', 'certificate_hash_mismatch'])

const friendlyLabels: Record<string, string> = {
  certificate_matches_chain_record: 'Matches chain record',
  certificate_hash_mismatch: 'Hash mismatch',
  certificate_not_found: 'No certificate',
  awaiting_launch: 'Awaiting launch',
  preflight_passed: 'Preflight passed',
  preflight_failed: 'Preflight failed',
  recorded: 'Recorded on-chain',
  pending: 'Pending',
  failed: 'Failed',
}

export function StatusPill({ status }: StatusPillProps) {
  const normalized = status.toLowerCase()
  const className = positive.has(normalized)
    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
    : negative.has(normalized)
      ? 'border-amber-200 bg-amber-50 text-amber-700'
      : 'border-gray-200 bg-gray-50 text-gray-700'

  const label =
    friendlyLabels[normalized] ?? status.replaceAll('_', ' ')

  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${className}`}
    >
      {label}
    </span>
  )
}
