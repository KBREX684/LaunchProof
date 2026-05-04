import type { BagsLiveClaimEvent, BagsLiveData } from './models'
import { isValidSolanaAddress } from './preflight'

const BAGS_API_BASE_URL =
  process.env.BAGS_API_BASE_URL ?? 'https://public-api-v2.bags.fm/api/v1'
const LAMPORTS_PER_SOL = 1_000_000_000n

type JsonObject = Record<string, unknown>

type BagsClaimEventResponseRow = {
  wallet: string
  isCreator: boolean
  amount: string
  signature: string
  timestamp: string
}

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function getString(value: JsonObject, key: string) {
  const item = value[key]

  return typeof item === 'string' ? item : undefined
}

function getBoolean(value: JsonObject, key: string) {
  const item = value[key]

  return typeof item === 'boolean' ? item : undefined
}

function emptyLiveData({
  status,
  tokenMint,
  message,
}: {
  status: BagsLiveData['status']
  tokenMint?: string
  message: string
}): BagsLiveData {
  return {
    ok: false,
    status,
    tokenMint,
    claimEvents: [],
    message,
  }
}

export function lamportsToSolString(value: string) {
  if (!/^\d+$/.test(value)) {
    return undefined
  }

  const lamports = BigInt(value)
  const whole = lamports / LAMPORTS_PER_SOL
  const fraction = lamports % LAMPORTS_PER_SOL

  if (fraction === 0n) {
    return whole.toString()
  }

  const fractionText = fraction.toString().padStart(9, '0').replace(/0+$/, '')

  return `${whole.toString()}.${fractionText}`
}

export function readLifetimeFeesResponse(json: unknown) {
  if (!isObject(json) || json.success !== true) {
    return undefined
  }

  return typeof json.response === 'string' && /^\d+$/.test(json.response)
    ? json.response
    : undefined
}

function readClaimEventRow(row: unknown): BagsClaimEventResponseRow | undefined {
  if (!isObject(row)) {
    return undefined
  }

  const wallet = getString(row, 'wallet')
  const isCreator = getBoolean(row, 'isCreator')
  const amount = getString(row, 'amount')
  const signature = getString(row, 'signature')
  const timestamp = getString(row, 'timestamp')

  if (
    !wallet ||
    typeof isCreator !== 'boolean' ||
    !amount ||
    !signature ||
    !timestamp
  ) {
    return undefined
  }

  return {
    wallet,
    isCreator,
    amount,
    signature,
    timestamp,
  }
}

export function readClaimEventsResponse(json: unknown) {
  if (
    !isObject(json) ||
    json.success !== true ||
    !isObject(json.response) ||
    !Array.isArray(json.response.events)
  ) {
    return undefined
  }

  const events: BagsClaimEventResponseRow[] = []

  for (const row of json.response.events) {
    const event = readClaimEventRow(row)

    if (!event) {
      return undefined
    }

    events.push(event)
  }

  return events
}

function toClaimEvent(
  row: BagsClaimEventResponseRow,
  index: number,
): BagsLiveClaimEvent {
  return {
    id: `${row.signature}-${index}`,
    wallet: row.wallet,
    isCreator: row.isCreator,
    amountLamports: row.amount,
    amountSol: lamportsToSolString(row.amount) ?? row.amount,
    signature: row.signature,
    timestamp: row.timestamp,
  }
}

function authHeaders(apiKey: string) {
  return {
    'x-api-key': apiKey,
  }
}

async function fetchJson(url: URL, apiKey: string) {
  const response = await fetch(url, {
    headers: authHeaders(apiKey),
    cache: 'no-store',
  })

  if (!response.ok) {
    return {
      response,
      json: undefined,
    }
  }

  return {
    response,
    json: (await response.json()) as unknown,
  }
}

export async function fetchBagsLiveData({
  tokenMint,
}: {
  tokenMint?: string
}): Promise<BagsLiveData> {
  const normalizedMint = tokenMint?.trim()

  if (!normalizedMint) {
    return emptyLiveData({
      status: 'awaiting_token_mint',
      message:
        'Awaiting Bags launch token mint. Certificate verification is already available.',
    })
  }

  if (!isValidSolanaAddress(normalizedMint)) {
    return emptyLiveData({
      status: 'token_not_launched',
      tokenMint: normalizedMint,
      message: 'Token mint is not a valid Solana address.',
    })
  }

  const apiKey = process.env.BAGS_API_KEY

  if (!apiKey) {
    return emptyLiveData({
      status: 'not_configured',
      tokenMint: normalizedMint,
      message:
        'BAGS_API_KEY is not configured. Certificate verification is unaffected.',
    })
  }

  const lifetimeFeesUrl = new URL(
    `${BAGS_API_BASE_URL}/token-launch/lifetime-fees`,
  )
  lifetimeFeesUrl.searchParams.set('tokenMint', normalizedMint)

  const claimEventsUrl = new URL(
    `${BAGS_API_BASE_URL}/fee-share/token/claim-events`,
  )
  claimEventsUrl.searchParams.set('tokenMint', normalizedMint)
  claimEventsUrl.searchParams.set('mode', 'offset')
  claimEventsUrl.searchParams.set('limit', '10')
  claimEventsUrl.searchParams.set('offset', '0')

  try {
    const [lifetime, claims] = await Promise.all([
      fetchJson(lifetimeFeesUrl, apiKey),
      fetchJson(claimEventsUrl, apiKey),
    ])
    const responses = [lifetime.response, claims.response]

    if (responses.some((response) => response.status === 400 || response.status === 404)) {
      return emptyLiveData({
        status: 'token_not_launched',
        tokenMint: normalizedMint,
        message:
          'Bags live data is not available for this token mint yet. Certificate verification is unaffected.',
      })
    }

    if (responses.some((response) => !response.ok)) {
      return emptyLiveData({
        status: 'unavailable',
        tokenMint: normalizedMint,
        message:
          'Bags live data is temporarily unavailable. Certificate verification is unaffected.',
      })
    }

    const lifetimeFeesLamports = readLifetimeFeesResponse(lifetime.json)
    const claimRows = readClaimEventsResponse(claims.json)

    if (!lifetimeFeesLamports || !claimRows) {
      return emptyLiveData({
        status: 'unavailable',
        tokenMint: normalizedMint,
        message:
          'Bags API returned an unexpected live data shape. Certificate verification is unaffected.',
      })
    }

    return {
      ok: true,
      status: 'connected',
      tokenMint: normalizedMint,
      lifetimeFeesLamports,
      lifetimeFeesSol: lamportsToSolString(lifetimeFeesLamports),
      claimEvents: claimRows.map(toClaimEvent),
      fetchedAt: new Date().toISOString(),
      message:
        'Bags live fee activity is connected. LaunchProof certificate verification remains the source of launch-time proof.',
    }
  } catch {
    return emptyLiveData({
      status: 'unavailable',
      tokenMint: normalizedMint,
      message:
        'Bags live data request failed. Certificate verification is unaffected.',
    })
  }
}
