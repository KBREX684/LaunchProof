import { describe, expect, it } from 'vitest'
import { canonicalSerialize, sha256Hex } from './certificate'
import type { LaunchReadyCertificate } from './models'

const fixedCertificate: LaunchReadyCertificate = {
  id: 'cert-fixed-1',
  version: 'LaunchProofCertificate/v1',
  launchProofVersion: '0.1.0',
  projectName: 'Fixed Certificate',
  tokenDraftId: 'draft-fixed-1',
  tokenDraftMetadataHash:
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  feeRecipients: [
    {
      id: 'recipient-fixed-1',
      draftId: 'draft-fixed-1',
      type: 'wallet',
      input: 'Signer111111111111111111111111111111111111111',
      wallet: 'Signer111111111111111111111111111111111111111',
      bps: 10000,
      resolveStatus: 'resolved',
      resolveSource: 'unit_test',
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

describe('certificate canonical hashing', () => {
  it('keeps a known certificate hash stable', () => {
    expect(sha256Hex(fixedCertificate)).toBe(
      '617b577a664b6b19a9428f7ff4e922902f3e9029ce207d5c8bfd325b0b8ccec6',
    )
  })

  it('hashes the same certificate the same way regardless of key order', () => {
    const reorderedCertificate = {
      ...Object.fromEntries(Object.entries(fixedCertificate).reverse()),
      feeRecipients: [
        Object.fromEntries(
          Object.entries(fixedCertificate.feeRecipients[0]).reverse(),
        ),
      ],
      preflight: {
        checks: [
          Object.fromEntries(
            Object.entries(fixedCertificate.preflight.checks[0]).reverse(),
          ),
        ],
        status: fixedCertificate.preflight.status,
      },
    }

    expect(sha256Hex(reorderedCertificate)).toBe(sha256Hex(fixedCertificate))
  })

  it('changes the hash when certificate content changes', () => {
    expect(
      sha256Hex({
        ...fixedCertificate,
        projectName: 'Changed Certificate',
      }),
    ).not.toBe(sha256Hex(fixedCertificate))
  })

  it('rejects non-JSON-safe values', () => {
    expect(() => canonicalSerialize({ createdAt: new Date() })).toThrow(
      /plain object/,
    )
    expect(() => canonicalSerialize({ value: 1n })).toThrow(/bigint/)
    expect(() => canonicalSerialize({ value: () => 'nope' })).toThrow(
      /function/,
    )
  })
})
