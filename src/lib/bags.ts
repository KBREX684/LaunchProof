import { sha256Hex } from './certificate'
import type {
  FeeShareRecipient,
  PreflightCheck,
  PreflightLaunchInput,
  PreflightResult,
  RawPreflightRecipient,
  RecipientType,
} from './models'
import { isValidSolanaAddress } from './preflight'

const BAGS_API_BASE_URL =
  process.env.BAGS_API_BASE_URL ?? 'https://public-api-v2.bags.fm/api/v1'
const BAGS_LAUNCH_URL = 'https://bags.fm/launch'
const TOTAL_BPS = 10000

export type PreflightResolvedRecipient = {
  id: string
  draftId: string
  type: RecipientType
  input: string
  platform?: 'twitter' | 'solana'
  username?: string
  wallet?: string
  claimAuthority?: string
  bps?: number
  resolveStatus: 'resolved' | 'pending' | 'failed'
  resolveSource?: string
}

export type BlockedRecipient = {
  id: string
  input: string
  reason: string
}

export type LaunchProofResolvedFeeShareConfigEntry = {
  wallet: string
  claimAuthority: string
  basisPoints: number
}

export type BagsLaunchFeeShareEntry = {
  allocationBps: number
  platform: 'twitter' | 'solana'
  username: string
}

export type BagsLaunchIntent = {
  intent: {
    baseUrl: string
    path: '/launch'
    params: {
      intent: 'true'
      name: string
      ticker: string
      admin: string
      feeShareEnabled: 'true'
      feeShareType: 'multi'
      feeShare: BagsLaunchFeeShareEntry[]
    }
    launchProofResolvedConfig: LaunchProofResolvedFeeShareConfigEntry[]
  }
  intentHash: string
  url: string
}

export type BpsRepairSuggestion = {
  message: string
  recipients: RawPreflightRecipient[]
}

export type BagsPreflightResult = {
  ok: boolean
  launch: PreflightLaunchInput
  normalizedRecipients: PreflightResolvedRecipient[]
  blockedRecipients: BlockedRecipient[]
  resolvedCertificateRecipients: FeeShareRecipient[]
  resolvedFeeShareConfig: LaunchProofResolvedFeeShareConfigEntry[]
  bagsFeeShare: BagsLaunchFeeShareEntry[]
  preflight: PreflightResult
  canCreateCertificate: boolean
  repairSuggestion?: BpsRepairSuggestion
  launchIntent?: BagsLaunchIntent
  launchIntentUrl?: string
  launchIntentHash?: string
}

type BagsWalletLookup = {
  username: string
  provider: 'twitter'
  wallet?: string
  claimAuthority?: string
  platformData?: unknown
  source: string
}

type JsonObject = Record<string, unknown>

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function getString(value: unknown, key: string): string | undefined {
  if (!isObject(value)) {
    return undefined
  }

  const item = value[key]
  return typeof item === 'string' ? item : undefined
}

function normalizeTwitterHandle(input: string) {
  return input.trim().replace(/^@/, '').toLowerCase()
}

function normalizeWalletInput(input: string) {
  return input.trim()
}

function getRecipientKey(recipient: PreflightResolvedRecipient) {
  if (recipient.type === 'twitter' && recipient.username) {
    return `twitter:${recipient.username.toLowerCase()}`
  }

  if (recipient.wallet) {
    return `wallet:${recipient.wallet}`
  }

  return `${recipient.type}:${recipient.input.toLowerCase()}`
}

function isPositiveBps(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) > 0 && Number(value) <= TOTAL_BPS
}

function check({
  code,
  label,
  severity,
  passed,
  message,
}: PreflightCheck): PreflightCheck {
  return {
    code,
    label,
    severity,
    passed,
    message,
  }
}

function toBagsApiItems(handles: string[]) {
  return handles.map((handle) => ({
    username: handle,
    provider: 'twitter',
  }))
}

function readBagsLookupResponse(json: unknown): Map<string, BagsWalletLookup> | null {
  if (!isObject(json) || json.success !== true || !Array.isArray(json.response)) {
    return null
  }

  const lookups = new Map<string, BagsWalletLookup>()

  for (const row of json.response) {
    const username = getString(row, 'username')
    const provider = getString(row, 'provider')
    const wallet = getString(row, 'wallet')

    if (username && provider === 'twitter' && wallet) {
      lookups.set(username.toLowerCase(), {
        username: username.toLowerCase(),
        provider: 'twitter',
        wallet,
        claimAuthority: wallet,
        platformData: isObject(row) ? row.platformData : undefined,
        source: 'bags_fee_share_wallet_api',
      })
    }
  }

  return lookups
}

async function resolveTwitterWallets(handles: string[]) {
  const uniqueHandles = Array.from(new Set(handles.map(normalizeTwitterHandle)))
  const lookups = new Map<string, BagsWalletLookup>()

  if (uniqueHandles.length === 0) {
    return lookups
  }

  const apiKey = process.env.BAGS_API_KEY

  if (!apiKey) {
    for (const handle of uniqueHandles) {
      lookups.set(handle, {
        username: handle,
        provider: 'twitter',
        source: 'bags_api_key_missing',
      })
    }

    return lookups
  }

  try {
    const response = await fetch(
      `${BAGS_API_BASE_URL}/token-launch/fee-share/wallet/v2/bulk`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          items: toBagsApiItems(uniqueHandles),
        }),
      },
    )

    if (!response.ok) {
      for (const handle of uniqueHandles) {
        lookups.set(handle, {
          username: handle,
          provider: 'twitter',
          source: `bags_api_http_${response.status}`,
        })
      }

      return lookups
    }

    const rows = readBagsLookupResponse(await response.json())

    if (!rows) {
      for (const handle of uniqueHandles) {
        lookups.set(handle, {
          username: handle,
          provider: 'twitter',
          source: 'bags_api_unexpected_shape',
        })
      }

      return lookups
    }

    for (const [handle, lookup] of rows.entries()) {
      lookups.set(handle, lookup)
    }

    for (const handle of uniqueHandles) {
      if (!lookups.has(handle)) {
        lookups.set(handle, {
          username: handle,
          provider: 'twitter',
          source: 'bags_api_missing_response',
        })
      }
    }
  } catch {
    for (const handle of uniqueHandles) {
      lookups.set(handle, {
        username: handle,
        provider: 'twitter',
        source: 'bags_api_request_failed',
      })
    }
  }

  return lookups
}

function normalizeRecipients({
  draftId,
  recipients,
  twitterLookups,
}: {
  draftId: string
  recipients: RawPreflightRecipient[]
  twitterLookups: Map<string, BagsWalletLookup>
}): PreflightResolvedRecipient[] {
  return recipients.map((recipient, index) => {
    const id = recipient.id ?? `recipient-${index + 1}`
    const base = {
      id,
      draftId,
      input: recipient.input.trim(),
      bps: recipient.bps,
    }

    if (recipient.type === 'twitter') {
      const username = normalizeTwitterHandle(recipient.input)
      const lookup = twitterLookups.get(username)
      const resolved = lookup?.wallet && isValidSolanaAddress(lookup.wallet)

      return {
        ...base,
        type: 'twitter',
        platform: 'twitter',
        username,
        wallet: lookup?.wallet,
        claimAuthority: lookup?.wallet,
        resolveStatus: resolved ? 'resolved' : 'failed',
        resolveSource: lookup?.source ?? 'bags_api_missing_response',
      }
    }

    const wallet = normalizeWalletInput(recipient.input)
    const resolved = isValidSolanaAddress(wallet)

    return {
      ...base,
      type: 'wallet',
      platform: 'solana',
      username: wallet,
      wallet: resolved ? wallet : undefined,
      claimAuthority: resolved ? wallet : undefined,
      resolveStatus: resolved ? 'resolved' : 'failed',
      resolveSource: resolved ? 'direct_wallet' : 'local_wallet_validation',
    }
  })
}

function toResolvedCertificateRecipients(
  recipients: PreflightResolvedRecipient[],
): FeeShareRecipient[] {
  return recipients.flatMap((recipient) => {
    if (
      recipient.resolveStatus !== 'resolved' ||
      !recipient.wallet ||
      !recipient.claimAuthority ||
      !isPositiveBps(recipient.bps)
    ) {
      return []
    }

    return [
      {
        id: recipient.id,
        draftId: recipient.draftId,
        type: recipient.type,
        input: recipient.input,
        platform: recipient.platform,
        username: recipient.username,
        wallet: recipient.wallet,
        claimAuthority: recipient.claimAuthority,
        bps: recipient.bps,
        resolveStatus: recipient.resolveStatus,
        resolveSource: recipient.resolveSource,
      },
    ]
  })
}

function toBlockedRecipients(
  recipients: PreflightResolvedRecipient[],
): BlockedRecipient[] {
  return recipients.flatMap((recipient) => {
    if (recipient.resolveStatus !== 'resolved' || !recipient.wallet) {
      return [
        {
          id: recipient.id,
          input: recipient.input,
          reason: recipient.resolveSource ?? 'recipient_resolve_failed',
        },
      ]
    }

    if (!isPositiveBps(recipient.bps)) {
      return [
        {
          id: recipient.id,
          input: recipient.input,
          reason: 'missing_allocation',
        },
      ]
    }

    return []
  })
}

function buildChecks({
  launch,
  rawRecipients,
  normalizedRecipients,
}: {
  launch: PreflightLaunchInput
  rawRecipients: RawPreflightRecipient[]
  normalizedRecipients: PreflightResolvedRecipient[]
}) {
  const missingAllocations = rawRecipients.filter(
    (recipient) => !isPositiveBps(recipient.bps),
  )
  const totalBps = rawRecipients.reduce(
    (sum, recipient) => sum + (isPositiveBps(recipient.bps) ? recipient.bps : 0),
    0,
  )
  const invalidWallets = normalizedRecipients.filter(
    (recipient) =>
      recipient.type === 'wallet' && recipient.resolveStatus !== 'resolved',
  )
  const unresolvedRecipients = normalizedRecipients.filter(
    (recipient) => recipient.resolveStatus !== 'resolved',
  )
  const seenKeys = new Set<string>()
  const duplicateKeys = new Set<string>()

  for (const recipient of normalizedRecipients) {
    const key = getRecipientKey(recipient)

    if (seenKeys.has(key)) {
      duplicateKeys.add(key)
    }

    seenKeys.add(key)
  }

  const tokenMetadataValid =
    launch.tokenName.trim().length >= 3 &&
    launch.tokenName.trim().length <= 32 &&
    /^[a-z0-9]{3,10}$/i.test(launch.tokenTicker.trim())
  const creatorWalletValid = isValidSolanaAddress(launch.creatorWallet)
  const unresolvedSources = Array.from(
    new Set(unresolvedRecipients.map((recipient) => recipient.resolveSource)),
  )
    .filter(Boolean)
    .join(', ')

  const checks = [
    check({
      code: 'launch_metadata',
      label: 'Launch metadata',
      severity: 'warning',
      passed: tokenMetadataValid,
      message: tokenMetadataValid
        ? 'Token name and ticker satisfy Bags launch intent guidance.'
        : 'Bags may reject or ignore token metadata outside 3-32 chars for name and 3-10 alphanumeric chars for ticker.',
    }),
    check({
      code: 'creator_wallet',
      label: 'Creator wallet',
      severity: 'error',
      passed: creatorWalletValid,
      message: creatorWalletValid
        ? 'Creator wallet is a valid Solana address.'
        : 'Creator wallet cannot be parsed as a Solana address.',
    }),
    check({
      code: 'invalid_wallet',
      label: 'Wallet addresses',
      severity: 'error',
      passed: invalidWallets.length === 0,
      message:
        invalidWallets.length === 0
          ? 'Wallet recipients are valid Solana addresses.'
          : `${invalidWallets.length} wallet recipient cannot be parsed.`,
    }),
    check({
      code: 'recipient_resolve',
      label: 'Bags recipient resolve',
      severity: 'error',
      passed: unresolvedRecipients.length === 0,
      message:
        unresolvedRecipients.length === 0
          ? 'Every recipient has a resolved wallet.'
          : `${unresolvedRecipients.length} recipient cannot be resolved${
              unresolvedSources ? `: ${unresolvedSources}` : ''
            }.`,
    }),
    check({
      code: 'duplicate_recipient',
      label: 'Duplicate recipients',
      severity: 'error',
      passed: duplicateKeys.size === 0,
      message:
        duplicateKeys.size === 0
          ? 'No duplicate recipient inputs or resolved wallets found.'
          : `Duplicate recipients: ${Array.from(duplicateKeys).join(', ')}.`,
    }),
    check({
      code: 'missing_allocation',
      label: 'Missing allocation',
      severity: 'error',
      passed: missingAllocations.length === 0,
      message:
        missingAllocations.length === 0
          ? 'Every recipient has a positive BPS allocation.'
          : `${missingAllocations.length} recipient allocation is missing or not positive.`,
    }),
    check({
      code: 'bps_total',
      label: 'BPS total',
      severity: 'error',
      passed: totalBps === TOTAL_BPS,
      message:
        totalBps === TOTAL_BPS
          ? 'Fee split totals 10000 BPS.'
          : `Fee split totals ${totalBps} BPS. Bags may accept less, but LaunchProof MVP requires a complete 10000 BPS allocation.`,
    }),
  ]

  return {
    checks,
    totalBps,
  }
}

function toPreflightResult(checks: PreflightCheck[]): PreflightResult {
  return {
    status: checks.every((item) => item.severity !== 'error' || item.passed)
      ? 'preflight_passed'
      : 'preflight_failed',
    checks,
  }
}

function toResolvedFeeShareConfig(
  recipients: FeeShareRecipient[],
): LaunchProofResolvedFeeShareConfigEntry[] {
  return recipients.map((recipient) => ({
    wallet: recipient.wallet ?? recipient.input,
    claimAuthority: recipient.claimAuthority ?? recipient.wallet ?? recipient.input,
    basisPoints: recipient.bps,
  }))
}

function toBagsFeeShare(
  recipients: FeeShareRecipient[],
): BagsLaunchFeeShareEntry[] {
  return recipients.map((recipient) => ({
    allocationBps: recipient.bps,
    platform: recipient.type === 'twitter' ? 'twitter' : 'solana',
    username:
      recipient.type === 'twitter'
        ? recipient.username ?? recipient.input.replace(/^@/, '')
        : recipient.wallet ?? recipient.input,
  }))
}

export function createBagsLaunchIntent({
  launch,
  recipients,
}: {
  launch: PreflightLaunchInput
  recipients: FeeShareRecipient[]
}): BagsLaunchIntent {
  const launchProofResolvedConfig = toResolvedFeeShareConfig(recipients)
  const feeShare = toBagsFeeShare(recipients)
  const intent = {
    baseUrl: 'https://bags.fm',
    path: '/launch' as const,
    params: {
      intent: 'true' as const,
      name: launch.tokenName.trim(),
      ticker: launch.tokenTicker.trim().toUpperCase(),
      admin: launch.creatorWallet.trim(),
      feeShareEnabled: 'true' as const,
      feeShareType: 'multi' as const,
      feeShare,
    },
    launchProofResolvedConfig,
  }
  const intentHash = sha256Hex(intent)
  const url = new URL(BAGS_LAUNCH_URL)

  url.searchParams.set('intent', 'true')
  url.searchParams.set('name', intent.params.name)
  url.searchParams.set('ticker', intent.params.ticker)
  url.searchParams.set('admin', intent.params.admin)
  url.searchParams.set('feeShareEnabled', 'true')
  url.searchParams.set('feeShareType', 'multi')
  url.searchParams.set('feeShare', JSON.stringify(feeShare))

  return {
    intent,
    intentHash,
    url: url.toString(),
  }
}

function distributeRemainder(total: number, count: number) {
  const base = Math.floor(total / count)
  const remainder = total - base * count

  return Array.from({ length: count }, (_item, index) =>
    index < remainder ? base + 1 : base,
  )
}

function normalizeWeightsToBps(weights: number[]) {
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0)

  if (totalWeight <= 0) {
    return distributeRemainder(TOTAL_BPS, weights.length)
  }

  const scaled = weights.map((weight, index) => {
    const exact = (weight / totalWeight) * TOTAL_BPS

    return {
      index,
      floor: Math.floor(exact),
      fraction: exact - Math.floor(exact),
    }
  })
  const floorTotal = scaled.reduce((sum, item) => sum + item.floor, 0)
  const result = scaled.map((item) => item.floor)
  let remaining = TOTAL_BPS - floorTotal

  for (const item of scaled
    .toSorted((left, right) =>
      right.fraction === left.fraction
        ? left.index - right.index
        : right.fraction - left.fraction,
    )) {
    if (remaining <= 0) {
      break
    }

    result[item.index] += 1
    remaining -= 1
  }

  return result
}

export function repairBpsAllocations(
  recipients: RawPreflightRecipient[],
): BpsRepairSuggestion {
  const repaired = recipients.map((recipient) => ({ ...recipient }))
  const missingIndexes = repaired.flatMap((recipient, index) =>
    isPositiveBps(recipient.bps) ? [] : [index],
  )
  const validTotal = repaired.reduce(
    (sum, recipient) => sum + (isPositiveBps(recipient.bps) ? recipient.bps : 0),
    0,
  )

  if (missingIndexes.length > 0 && validTotal < TOTAL_BPS) {
    const allocations = distributeRemainder(
      TOTAL_BPS - validTotal,
      missingIndexes.length,
    )

    missingIndexes.forEach((recipientIndex, allocationIndex) => {
      repaired[recipientIndex].bps = allocations[allocationIndex]
    })

    return {
      message: 'Filled missing BPS allocations with the remaining split.',
      recipients: repaired,
    }
  }

  const weights =
    validTotal === 0
      ? repaired.map(() => 1)
      : repaired.map((recipient) =>
          isPositiveBps(recipient.bps) ? recipient.bps : 1,
        )
  const normalized = normalizeWeightsToBps(weights)

  normalized.forEach((bps, index) => {
    repaired[index].bps = bps
  })

  return {
    message: 'Normalized BPS allocations to total 10000.',
    recipients: repaired,
  }
}

function finalizeBagsPreflight({
  launch,
  recipients,
  normalizedRecipients,
}: {
  launch: PreflightLaunchInput
  recipients: RawPreflightRecipient[]
  normalizedRecipients: PreflightResolvedRecipient[]
}): BagsPreflightResult {
  const resolvedCertificateRecipients =
    toResolvedCertificateRecipients(normalizedRecipients)
  const blockedRecipients = toBlockedRecipients(normalizedRecipients)
  const { checks } = buildChecks({
    launch,
    rawRecipients: recipients,
    normalizedRecipients,
  })
  const preflight = toPreflightResult(checks)
  const canCreateCertificate =
    preflight.status === 'preflight_passed' && blockedRecipients.length === 0
  const resolvedFeeShareConfig = toResolvedFeeShareConfig(
    resolvedCertificateRecipients,
  )
  const bagsFeeShare = toBagsFeeShare(resolvedCertificateRecipients)
  const repairSuggestion =
    recipients.length > 0 ? repairBpsAllocations(recipients) : undefined
  const launchIntent = canCreateCertificate
    ? createBagsLaunchIntent({
        launch,
        recipients: resolvedCertificateRecipients,
      })
    : undefined

  return {
    ok: canCreateCertificate,
    launch: {
      tokenName: launch.tokenName.trim(),
      tokenTicker: launch.tokenTicker.trim().toUpperCase(),
      creatorWallet: launch.creatorWallet.trim(),
    },
    normalizedRecipients,
    blockedRecipients,
    resolvedCertificateRecipients,
    resolvedFeeShareConfig,
    bagsFeeShare,
    preflight,
    canCreateCertificate,
    repairSuggestion,
    launchIntent,
    launchIntentUrl: launchIntent?.url,
    launchIntentHash: launchIntent?.intentHash,
  }
}

export function buildResolvedBagsPreflight({
  launch,
  recipients,
}: {
  launch: PreflightLaunchInput
  recipients: FeeShareRecipient[]
}) {
  const normalizedRecipients: PreflightResolvedRecipient[] = recipients.map(
    (recipient) => ({
      id: recipient.id,
      draftId: recipient.draftId,
      type: recipient.type,
      input: recipient.input,
      platform: recipient.type === 'twitter' ? 'twitter' : 'solana',
      username:
        recipient.username ??
        (recipient.type === 'twitter'
          ? normalizeTwitterHandle(recipient.input)
          : recipient.wallet ?? recipient.input),
      wallet: recipient.wallet,
      claimAuthority: recipient.claimAuthority ?? recipient.wallet,
      bps: recipient.bps,
      resolveStatus: recipient.resolveStatus,
      resolveSource: recipient.resolveSource,
    }),
  )
  const rawRecipients: RawPreflightRecipient[] = recipients.map((recipient) => ({
    id: recipient.id,
    type: recipient.type,
    input: recipient.input,
    bps: recipient.bps,
  }))

  return finalizeBagsPreflight({
    launch,
    recipients: rawRecipients,
    normalizedRecipients,
  })
}

export async function buildBagsPreflight({
  launch,
  recipients,
  draftId = `draft-${Date.now()}`,
}: {
  launch: PreflightLaunchInput
  recipients: RawPreflightRecipient[]
  draftId?: string
}): Promise<BagsPreflightResult> {
  const twitterHandles = recipients.flatMap((recipient) =>
    recipient.type === 'twitter' ? [normalizeTwitterHandle(recipient.input)] : [],
  )
  const twitterLookups = await resolveTwitterWallets(twitterHandles)
  const normalizedRecipients = normalizeRecipients({
    draftId,
    recipients,
    twitterLookups,
  })

  return finalizeBagsPreflight({
    launch,
    recipients,
    normalizedRecipients,
  })
}
