import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sha256Hex } from '@/lib/certificate'
import type { LaunchReadyCertificate } from '@/lib/models'

vi.mock('@/lib/certificate-store', () => ({
  getCertificateRecord: vi.fn(),
  getMemoRecordByCertificateId: vi.fn(),
}))

vi.mock('@/lib/solana-rpc', () => ({
  fetchMemoFromSolana: vi.fn(),
}))

import {
  getCertificateRecord,
  getMemoRecordByCertificateId,
} from '@/lib/certificate-store'
import { fetchMemoFromSolana } from '@/lib/solana-rpc'
import { buildLaunchProofMemo } from '@/lib/solana-memo'
import { GET } from './[id]/verify/route'

const certificate: LaunchReadyCertificate = {
  id: 'cert-route-1',
  version: 'LaunchProofCertificate/v1',
  launchProofVersion: '0.1.0',
  projectName: 'Route Certificate',
  tokenDraftId: 'draft-route-1',
  tokenDraftMetadataHash:
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  feeRecipients: [
    {
      id: 'recipient-route-1',
      draftId: 'draft-route-1',
      type: 'wallet',
      input: 'Signer111111111111111111111111111111111111111',
      wallet: 'Signer111111111111111111111111111111111111111',
      bps: 10000,
      resolveStatus: 'resolved',
    },
  ],
  bpsTotal: 10000,
  bagsLaunchIntentHash:
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  timestamp: '2026-05-04T00:00:00.000Z',
  signerWallet: 'Signer111111111111111111111111111111111111111',
  preflight: {
    status: 'preflight_passed',
    checks: [
      {
        code: 'bps_total',
        label: 'BPS total',
        severity: 'error',
        passed: true,
        message: 'Fee split totals 10000 BPS.',
      },
    ],
  },
}

const certificateHash = sha256Hex(certificate)
const signature = 'tx-signature-1'

function verifyRequest(url: string) {
  return GET(new Request(url), {
    params: Promise.resolve({ id: certificate.id }),
  })
}

describe('certificate verify route', () => {
  beforeEach(() => {
    vi.mocked(getCertificateRecord).mockReturnValue({
      certificate,
      certificateHash,
    })
    vi.mocked(getMemoRecordByCertificateId).mockReturnValue(undefined)
    vi.mocked(fetchMemoFromSolana).mockReset()
  })

  it('returns certificate_not_found when no signature is available', async () => {
    const response = await verifyRequest(
      'http://localhost/api/certificates/cert-route-1/verify',
    )
    const json = await response.json()

    expect(json.status).toBe('certificate_not_found')
    expect(json.chainHash).toBeNull()
    expect(json.steps.every((step: { status: string }) => step.status === 'pending')).toBe(
      true,
    )
  })

  it('returns certificate_matches_chain_record for a matching chain memo', async () => {
    vi.mocked(fetchMemoFromSolana).mockResolvedValue({
      signature,
      slot: 1,
      blockTime: 1,
      memo: buildLaunchProofMemo({
        certificateHash,
        signerWallet: certificate.signerWallet,
      }),
    })

    const response = await verifyRequest(
      `http://localhost/api/certificates/cert-route-1/verify?signature=${signature}`,
    )
    const json = await response.json()

    expect(json.status).toBe('certificate_matches_chain_record')
    expect(json.chainHash).toBe(certificateHash)
    expect(json.signerMatches).toBe(true)
  })

  it('returns certificate_hash_mismatch for a different chain hash', async () => {
    vi.mocked(fetchMemoFromSolana).mockResolvedValue({
      signature,
      slot: 1,
      blockTime: 1,
      memo: buildLaunchProofMemo({
        certificateHash: 'c'.repeat(64),
        signerWallet: certificate.signerWallet,
      }),
    })

    const response = await verifyRequest(
      `http://localhost/api/certificates/cert-route-1/verify?signature=${signature}`,
    )
    const json = await response.json()

    expect(json.status).toBe('certificate_hash_mismatch')
    expect(json.chainHash).toBe('c'.repeat(64))
  })

  it('returns certificate_hash_mismatch for a different signer', async () => {
    vi.mocked(fetchMemoFromSolana).mockResolvedValue({
      signature,
      slot: 1,
      blockTime: 1,
      memo: buildLaunchProofMemo({
        certificateHash,
        signerWallet: 'DifferentSigner111111111111111111111111111111',
      }),
    })

    const response = await verifyRequest(
      `http://localhost/api/certificates/cert-route-1/verify?signature=${signature}`,
    )
    const json = await response.json()

    expect(json.status).toBe('certificate_hash_mismatch')
    expect(json.signerMatches).toBe(false)
  })
})
