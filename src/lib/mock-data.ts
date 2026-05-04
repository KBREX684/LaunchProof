import { buildResolvedBagsPreflight } from './bags'
import { createCertificate } from './certificate'
import type {
  FeeProofPage,
  FeeShareRecipient,
  SolanaMemoTxRecord,
  TokenDraft,
} from './models'
import {
  buildLaunchProofMemo,
  MEMO_PROGRAM_ID,
  solanaExplorerUrl,
} from './solana-memo'

export const sampleTokenDrafts: TokenDraft[] = [
  {
    id: 'draft-1777900212873',
    signerWallet: 'AHJZHQdMr7qFuxKN4j5gzTHs5jmYWrc5yCh8q86wErKs',
    createdAt: '2026-05-04T13:10:12.873Z',
  },
]

export const sampleRecipients: FeeShareRecipient[] = [
  {
    id: 'recipient-1',
    draftId: 'draft-1777900212873',
    type: 'wallet',
    input: 'AHJZHQdMr7qFuxKN4j5gzTHs5jmYWrc5yCh8q86wErKs',
    platform: 'solana',
    username: 'AHJZHQdMr7qFuxKN4j5gzTHs5jmYWrc5yCh8q86wErKs',
    wallet: 'AHJZHQdMr7qFuxKN4j5gzTHs5jmYWrc5yCh8q86wErKs',
    claimAuthority: 'AHJZHQdMr7qFuxKN4j5gzTHs5jmYWrc5yCh8q86wErKs',
    bps: 6000,
    resolveStatus: 'resolved',
    resolveSource: 'direct_wallet',
  },
  {
    id: 'recipient-2',
    draftId: 'draft-1777900212873',
    type: 'wallet',
    input: 'XKdU6j2Q7ZVRrteEhUyQURJaE9agpeo1xaz1H8WqUSt',
    platform: 'solana',
    username: 'XKdU6j2Q7ZVRrteEhUyQURJaE9agpeo1xaz1H8WqUSt',
    wallet: 'XKdU6j2Q7ZVRrteEhUyQURJaE9agpeo1xaz1H8WqUSt',
    claimAuthority: 'XKdU6j2Q7ZVRrteEhUyQURJaE9agpeo1xaz1H8WqUSt',
    bps: 4000,
    resolveStatus: 'resolved',
    resolveSource: 'direct_wallet',
  },
]

const sampleDraft = sampleTokenDrafts[0]
export const sampleProjectName = 'LaunchProof Demo Token'
export const sampleTicker = 'LPD'
const sampleLaunch = {
  tokenName: sampleProjectName,
  tokenTicker: sampleTicker,
  creatorWallet: sampleDraft.signerWallet,
}
const samplePreflight = buildResolvedBagsPreflight({
  launch: {
    ...sampleLaunch,
  },
  recipients: sampleRecipients,
})
const sampleLaunchIntent = samplePreflight.launchIntent

export const sampleCertificates = [
  createCertificate({
    id: 'cert-1777900212875',
    projectName: sampleProjectName,
    draft: sampleDraft,
    recipients: sampleRecipients,
    bagsLaunchIntentHash: sampleLaunchIntent?.intentHash ?? '',
    bagsLaunchIntentUrl: sampleLaunchIntent?.url,
    preflight: samplePreflight.preflight,
    timestamp: '2026-05-04T13:10:12.875Z',
  }),
]

export const sampleMemoRecords: SolanaMemoTxRecord[] = [
  {
    id: 'memo-1',
    certificateId: 'cert-1777900212875',
    cluster: 'devnet',
    memoProgramId: MEMO_PROGRAM_ID,
    memo: buildLaunchProofMemo({
      certificateHash: sampleCertificates[0].certificateHash,
      signerWallet: sampleCertificates[0].certificate.signerWallet,
    }),
    certificateHash: sampleCertificates[0].certificateHash,
    signerWallet: sampleCertificates[0].certificate.signerWallet,
    signature:
      '5kgcaBd4DAK8kna5S7RY8iazM9f4K4dFhTto1xve7krbNjJHK1sZFQYLMcUoMtkiXnCrsUeZa9j6NpU6wpsKjgDj',
    status: 'recorded',
    explorerUrl: solanaExplorerUrl(
      '5kgcaBd4DAK8kna5S7RY8iazM9f4K4dFhTto1xve7krbNjJHK1sZFQYLMcUoMtkiXnCrsUeZa9j6NpU6wpsKjgDj',
    ),
    confirmedAt: '2026-05-04T13:10:28.000Z',
  },
]

export const sampleFeeProofPages: FeeProofPage[] = [
  {
    id: 'demo-proof-1',
    certificateId: 'cert-1777900212875',
    draftId: 'draft-1777900212873',
    slug: 'launchproof-demo-token',
    displayName: sampleProjectName,
    ticker: sampleTicker,
    certificateStatus: 'certificate_matches_chain_record',
    bagsDataSource: 'Bags live data (awaiting token mint)',
    latestClaimEvents: [],
  },
]

export function getTokenDraftById(id: string) {
  return sampleTokenDrafts.find((draft) => draft.id === id)
}

export function getCertificateById(id: string) {
  return sampleCertificates.find((record) => record.certificate.id === id)
}

export function getMemoRecordByCertificateId(certificateId: string) {
  return sampleMemoRecords.find((record) => record.certificateId === certificateId)
}

export function getFeeProofById(id: string) {
  return sampleFeeProofPages.find((proof) => proof.id === id)
}

export function listFeeProofPages() {
  return sampleFeeProofPages
}
