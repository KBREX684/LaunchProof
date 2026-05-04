import type { BagsLiveData } from '@/lib/models'

function shortValue(value: string, head = 6, tail = 4) {
  if (value.length <= head + tail + 3) {
    return value
  }

  return `${value.slice(0, head)}...${value.slice(-tail)}`
}

function formatDateTime(value?: string) {
  if (!value) {
    return 'Pending'
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function statusLabel(status: BagsLiveData['status']) {
  if (status === 'connected') {
    return 'Live data connected'
  }

  if (status === 'awaiting_token_mint') {
    return 'Awaiting Bags launch'
  }

  if (status === 'not_configured') {
    return 'API key not configured'
  }

  if (status === 'token_not_launched') {
    return 'Token not launched'
  }

  return 'Bags data unavailable'
}

function statusClasses(status: BagsLiveData['status']) {
  if (status === 'connected') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-800'
  }

  if (status === 'awaiting_token_mint' || status === 'not_configured') {
    return 'border-amber-200 bg-amber-50 text-amber-800'
  }

  return 'border-gray-200 bg-gray-50 text-gray-700'
}

export function BagsLivePanel({ liveData }: { liveData: BagsLiveData }) {
  const hasEvents = liveData.claimEvents.length > 0

  return (
    <section className="rounded-md border border-line bg-gray-50 px-5 py-5 md:px-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
            Bags live fee activity
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            Post-launch Bags data is optional context. The certificate proof
            above remains valid even when live fee data is pending or
            unavailable.
          </p>
        </div>
        <span
          className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses(
            liveData.status,
          )}`}
        >
          {statusLabel(liveData.status)}
        </span>
      </div>

      <p className="mt-4 text-sm leading-6 text-gray-600">{liveData.message}</p>

      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-gray-500">Token mint</dt>
          <dd className="mt-1 break-all font-mono text-xs font-medium text-gray-700">
            {liveData.tokenMint ? shortValue(liveData.tokenMint, 8, 6) : 'Pending'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Lifetime fees</dt>
          <dd className="mt-1 font-medium text-gray-700">
            {liveData.lifetimeFeesSol
              ? `${liveData.lifetimeFeesSol} SOL`
              : 'Awaiting live data'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Fetched</dt>
          <dd className="mt-1 font-medium text-gray-700">
            {formatDateTime(liveData.fetchedAt)}
          </dd>
        </div>
      </dl>

      {liveData.status === 'connected' ? (
        <div className="mt-6 border-t border-line pt-5">
          <h2 className="text-base font-semibold text-ink">
            Recent Bags claim events
          </h2>
          {hasEvents ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-line text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="py-3 pr-4 font-medium">Time</th>
                    <th className="py-3 pr-4 font-medium">Wallet</th>
                    <th className="py-3 pr-4 font-medium">Amount</th>
                    <th className="py-3 pr-4 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {liveData.claimEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-gray-100 last:border-b-0"
                    >
                      <td className="py-3 pr-4 text-gray-600">
                        {formatDateTime(event.timestamp)}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-gray-700">
                        {shortValue(event.wallet)}
                      </td>
                      <td className="py-3 pr-4 text-gray-700">
                        {event.amountSol} SOL
                      </td>
                      <td className="py-3 pr-4 text-gray-500">
                        {event.isCreator ? 'Creator' : 'Recipient'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-600">
              Bags returned no claim events for this token yet.
            </p>
          )}
        </div>
      ) : null}
    </section>
  )
}
