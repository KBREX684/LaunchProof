import type { FeeShareRecipient } from '@/lib/models'

const palette = ['#0f766e', '#111827', '#b45309', '#4b5563', '#166534']

function shortLabel(recipient: FeeShareRecipient) {
  if (recipient.type === 'twitter') {
    return recipient.input
  }

  const wallet = recipient.wallet ?? recipient.input

  if (wallet.length <= 14) {
    return wallet
  }

  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`
}

export function getFeeSplitSegments(recipients: FeeShareRecipient[]) {
  const total = recipients.reduce((sum, recipient) => sum + recipient.bps, 0)

  if (total <= 0) {
    return {
      total,
      isValid: false,
      segments: [],
    }
  }

  return {
    total,
    isValid: true,
    segments: recipients.map((recipient, index) => ({
      recipient,
      color: palette[index % palette.length],
      width: (recipient.bps / total) * 100,
    })),
  }
}

export function FeeSplitBar({
  recipients,
}: {
  recipients: FeeShareRecipient[]
}) {
  const split = getFeeSplitSegments(recipients)

  if (!split.isValid) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        Invalid allocation. Fee split total is 0 BPS, so no allocation bar can
        be rendered.
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div
        className="flex h-4 w-full overflow-hidden rounded-sm border border-line bg-gray-100"
        role="img"
        aria-label="Fee split allocation"
      >
        {split.segments.map((segment) => (
          <div
            key={segment.recipient.id}
            style={{
              width: `${segment.width}%`,
              background: segment.color,
            }}
          />
        ))}
      </div>
      <ul className="grid gap-3 text-sm md:grid-cols-2">
        {split.segments.map((segment) => (
          <li
            key={segment.recipient.id}
            className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-b-0"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="h-2.5 w-2.5 flex-none rounded-sm"
                style={{ background: segment.color }}
                aria-hidden
              />
              <span className="truncate text-gray-700">
                {shortLabel(segment.recipient)}
              </span>
            </div>
            <span className="font-mono text-sm font-semibold text-ink">
              {(segment.recipient.bps / 100).toFixed(2)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
