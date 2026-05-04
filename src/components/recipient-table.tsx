import type { FeeShareRecipient } from '@/lib/models'

export function RecipientTable({
  recipients,
}: {
  recipients: FeeShareRecipient[]
}) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase text-gray-500">
          <tr>
            <th className="py-3 pr-4">Input</th>
            <th className="py-3 pr-4">Resolved wallet</th>
            <th className="py-3 pr-4">BPS</th>
            <th className="py-3 pr-4">Status</th>
          </tr>
        </thead>
        <tbody>
          {recipients.map((recipient) => (
            <tr key={recipient.id} className="border-b border-gray-100">
              <td className="py-3 pr-4 text-gray-700">{recipient.input}</td>
              <td className="py-3 pr-4 font-mono text-xs text-gray-700">
                {recipient.wallet ?? 'Pending resolve'}
              </td>
              <td className="py-3 pr-4 text-gray-700">{recipient.bps}</td>
              <td className="py-3 pr-4 text-gray-500">
                {recipient.resolveStatus.replaceAll('_', ' ')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
