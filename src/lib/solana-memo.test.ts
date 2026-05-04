import { describe, expect, it } from 'vitest'
import { buildLaunchProofMemo, parseLaunchProofMemo } from './solana-memo'

const hash = 'a'.repeat(64)
const signerWallet = 'Signer111111111111111111111111111111111111111'

describe('LaunchProof memo parsing', () => {
  it('parses a valid LaunchProof memo', () => {
    expect(
      parseLaunchProofMemo(
        buildLaunchProofMemo({ certificateHash: hash, signerWallet }),
      ),
    ).toEqual({ certificateHash: hash, signerWallet })
  })

  it('rejects invalid memo prefixes', () => {
    expect(parseLaunchProofMemo(`Other:v1:${hash}:signer:${signerWallet}`)).toBeNull()
  })

  it('rejects non-64-char hex hashes', () => {
    expect(
      parseLaunchProofMemo(`LaunchProof:v1:not-a-hash:signer:${signerWallet}`),
    ).toBeNull()
  })

  it('rejects memos without a signer', () => {
    expect(parseLaunchProofMemo(`LaunchProof:v1:${hash}:signer:`)).toBeNull()
  })
})
