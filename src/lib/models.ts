import { z } from 'zod'

export const recipientTypeSchema = z.enum(['twitter', 'wallet'])
export type RecipientType = z.infer<typeof recipientTypeSchema>

export const preflightLaunchInputSchema = z.object({
  tokenName: z.string().trim().min(1).max(64),
  tokenTicker: z.string().trim().min(1).max(32),
  creatorWallet: z.string().trim().min(1),
})
export type PreflightLaunchInput = z.infer<typeof preflightLaunchInputSchema>

export const rawPreflightRecipientSchema = z.object({
  id: z.string().optional(),
  type: recipientTypeSchema,
  input: z.string().trim().min(1),
  bps: z.number().int().min(0).max(10000).optional(),
})
export type RawPreflightRecipient = z.infer<
  typeof rawPreflightRecipientSchema
>

export const preflightStatusSchema = z.enum([
  'preflight_passed',
  'preflight_failed',
])
export type PreflightStatus = z.infer<typeof preflightStatusSchema>

export const certificateStatusSchema = z.enum([
  'awaiting_launch',
  'certificate_matches_chain_record',
  'certificate_hash_mismatch',
  'certificate_not_found',
])
export type CertificateStatus = z.infer<typeof certificateStatusSchema>

export const tokenDraftSchema = z.object({
  id: z.string(),
  signerWallet: z.string().min(1),
  createdAt: z.string(),
})
export type TokenDraft = z.infer<typeof tokenDraftSchema>

export const feeShareRecipientSchema = z.object({
  id: z.string(),
  draftId: z.string(),
  type: recipientTypeSchema,
  input: z.string().min(1),
  platform: z.string().optional(),
  username: z.string().optional(),
  wallet: z.string().optional(),
  claimAuthority: z.string().optional(),
  bps: z.number().int().min(1).max(10000),
  resolveStatus: z.enum(['resolved', 'pending', 'failed']),
  resolveSource: z.string().optional(),
})
export type FeeShareRecipient = z.infer<typeof feeShareRecipientSchema>

export const preflightCheckSchema = z.object({
  code: z.string(),
  label: z.string(),
  severity: z.enum(['error', 'warning']),
  passed: z.boolean(),
  message: z.string(),
})
export type PreflightCheck = z.infer<typeof preflightCheckSchema>

export const preflightResultSchema = z.object({
  status: preflightStatusSchema,
  checks: z.array(preflightCheckSchema),
})
export type PreflightResult = z.infer<typeof preflightResultSchema>

export const launchReadyCertificateSchema = z.object({
  id: z.string(),
  version: z.literal('LaunchProofCertificate/v1'),
  launchProofVersion: z.string(),
  projectName: z.string(),
  tokenDraftId: z.string(),
  tokenDraftMetadataHash: z.string(),
  feeRecipients: z.array(feeShareRecipientSchema),
  bpsTotal: z.number().int(),
  bagsLaunchIntentHash: z.string(),
  bagsLaunchIntentUrl: z.string().url().optional(),
  timestamp: z.string(),
  signerWallet: z.string(),
  preflight: preflightResultSchema,
})
export type LaunchReadyCertificate = z.infer<
  typeof launchReadyCertificateSchema
>

export const signedLaunchReadyCertificateSchema = z.object({
  certificate: launchReadyCertificateSchema,
  certificateHash: z.string(),
})
export type SignedLaunchReadyCertificate = z.infer<
  typeof signedLaunchReadyCertificateSchema
>

export const solanaMemoTxRecordSchema = z.object({
  id: z.string(),
  certificateId: z.string(),
  cluster: z.enum(['devnet', 'mainnet-beta']),
  memoProgramId: z.string(),
  memo: z.string(),
  certificateHash: z.string(),
  signerWallet: z.string(),
  signature: z.string().optional(),
  slot: z.number().int().optional(),
  status: z.enum(['pending', 'recorded', 'failed']),
  explorerUrl: z.string().url().optional(),
  confirmedAt: z.string().optional(),
})
export type SolanaMemoTxRecord = z.infer<typeof solanaMemoTxRecordSchema>

export const claimEventSchema = z.object({
  id: z.string(),
  tokenId: z.string(),
  recipientWallet: z.string(),
  amount: z.string(),
  source: z.string(),
  claimedAt: z.string(),
  txSignature: z.string().optional(),
})
export type ClaimEvent = z.infer<typeof claimEventSchema>

export const bagsLiveDataStatusSchema = z.enum([
  'awaiting_token_mint',
  'not_configured',
  'connected',
  'token_not_launched',
  'unavailable',
])
export type BagsLiveDataStatus = z.infer<typeof bagsLiveDataStatusSchema>

export const bagsLiveClaimEventSchema = z.object({
  id: z.string(),
  wallet: z.string(),
  isCreator: z.boolean(),
  amountLamports: z.string(),
  amountSol: z.string(),
  signature: z.string(),
  timestamp: z.string(),
})
export type BagsLiveClaimEvent = z.infer<typeof bagsLiveClaimEventSchema>

export const bagsLiveDataSchema = z.object({
  ok: z.boolean(),
  status: bagsLiveDataStatusSchema,
  tokenMint: z.string().optional(),
  lifetimeFeesLamports: z.string().optional(),
  lifetimeFeesSol: z.string().optional(),
  claimEvents: z.array(bagsLiveClaimEventSchema),
  fetchedAt: z.string().optional(),
  message: z.string(),
})
export type BagsLiveData = z.infer<typeof bagsLiveDataSchema>

export const feeProofPageSchema = z.object({
  id: z.string(),
  certificateId: z.string(),
  draftId: z.string(),
  slug: z.string(),
  displayName: z.string(),
  ticker: z.string(),
  tokenMint: z.string().optional(),
  certificateStatus: certificateStatusSchema,
  bagsDataSource: z.string(),
  lifetimeFees: z
    .object({
      amount: z.string(),
      currency: z.string(),
    })
    .optional(),
  latestClaimEvents: z.array(claimEventSchema),
  lastUpdatedAt: z.string().optional(),
})
export type FeeProofPage = z.infer<typeof feeProofPageSchema>
