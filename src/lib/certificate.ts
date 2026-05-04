import { createHash } from 'node:crypto'
import type {
  FeeShareRecipient,
  LaunchReadyCertificate,
  SignedLaunchReadyCertificate,
  TokenDraft,
} from './models'
import { launchReadyCertificateSchema, type PreflightResult } from './models'

type CertificateInput = {
  id: string
  projectName: string
  draft: TokenDraft
  recipients: FeeShareRecipient[]
  bagsLaunchIntentHash: string
  bagsLaunchIntentUrl?: string
  preflight: PreflightResult
  timestamp: string
}

type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue | undefined }

function isPlainObject(value: object) {
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function toCanonicalJsonValue(value: unknown, path = '$'): JsonValue | undefined {
  if (value === undefined) {
    return undefined
  }

  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return value
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError(`${path} must be a finite number.`)
    }

    return value
  }

  if (Array.isArray(value)) {
    return value.map((item, index) => {
      const jsonValue = toCanonicalJsonValue(item, `${path}[${index}]`)

      if (jsonValue === undefined) {
        throw new TypeError(`${path}[${index}] cannot be undefined.`)
      }

      return jsonValue
    })
  }

  if (typeof value === 'object') {
    if (!isPlainObject(value)) {
      throw new TypeError(`${path} must be a JSON-safe plain object.`)
    }

    return Object.fromEntries(
      Object.entries(value)
        .map(([key, item]) => [key, toCanonicalJsonValue(item, `${path}.${key}`)])
        .filter(([, item]) => item !== undefined),
    ) as { [key: string]: JsonValue }
  }

  throw new TypeError(`${path} contains non-JSON value type: ${typeof value}.`)
}

export function canonicalSerialize(value: unknown): string {
  const jsonValue = toCanonicalJsonValue(value)

  if (jsonValue === undefined) {
    throw new TypeError('Cannot serialize undefined as a top-level value.')
  }

  if (jsonValue === null || typeof jsonValue !== 'object') {
    return JSON.stringify(jsonValue)
  }

  if (Array.isArray(jsonValue)) {
    return `[${jsonValue.map((item) => canonicalSerialize(item)).join(',')}]`
  }

  const entries = Object.entries(jsonValue)
    .filter(([, item]) => item !== undefined)
    .sort(([left], [right]) => left.localeCompare(right))

  return `{${entries
    .map(([key, item]) => `${JSON.stringify(key)}:${canonicalSerialize(item)}`)
    .join(',')}}`
}

export function sha256Hex(value: unknown): string {
  return createHash('sha256').update(canonicalSerialize(value)).digest('hex')
}

export function createCertificate(
  input: CertificateInput,
): SignedLaunchReadyCertificate {
  const tokenDraftMetadataHash = sha256Hex({
    draftId: input.draft.id,
    recipients: input.recipients.map((recipient) => ({
      input: recipient.input,
      type: recipient.type,
      wallet: recipient.wallet,
      bps: recipient.bps,
    })),
    signerWallet: input.draft.signerWallet,
  })

  const certificate: LaunchReadyCertificate = {
    id: input.id,
    version: 'LaunchProofCertificate/v1' as const,
    launchProofVersion: '0.1.0',
    projectName: input.projectName,
    tokenDraftId: input.draft.id,
    tokenDraftMetadataHash,
    feeRecipients: input.recipients,
    bpsTotal: input.recipients.reduce((sum, recipient) => sum + recipient.bps, 0),
    bagsLaunchIntentHash: input.bagsLaunchIntentHash,
    bagsLaunchIntentUrl: input.bagsLaunchIntentUrl,
    timestamp: input.timestamp,
    signerWallet: input.draft.signerWallet,
    preflight: input.preflight,
  }
  const parsed = launchReadyCertificateSchema.safeParse(certificate)

  if (!parsed.success) {
    throw new Error(`Invalid LaunchProof certificate: ${parsed.error.message}`)
  }

  return {
    certificate: parsed.data,
    certificateHash: sha256Hex(parsed.data),
  }
}
