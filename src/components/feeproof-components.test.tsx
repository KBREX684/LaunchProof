import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BagsLivePanel } from './bags-live-panel'
import { CertificateHero } from './certificate-hero'
import { FeeSplitBar, getFeeSplitSegments } from './fee-split-bar'
import {
  sampleFeeProofPages,
  sampleMemoRecords,
  sampleProjectName,
  sampleTicker,
} from '@/lib/mock-data'
import type { FeeShareRecipient } from '@/lib/models'

const walletRecipient: FeeShareRecipient = {
  id: 'recipient-test-1',
  draftId: 'draft-test-1',
  type: 'wallet',
  input: 'Signer111111111111111111111111111111111111111',
  wallet: 'Signer111111111111111111111111111111111111111',
  bps: 10000,
  resolveStatus: 'resolved',
}

describe('FeeProof presentation components', () => {
  it('shows invalid allocation instead of drawing an empty split bar', () => {
    const split = getFeeSplitSegments([])
    const markup = renderToStaticMarkup(<FeeSplitBar recipients={[]} />)

    expect(split.isValid).toBe(false)
    expect(markup).toContain('Invalid allocation')
  })

  it('uses explicit FeeProof display fields instead of deriving ticker from projectName', () => {
    const proof = sampleFeeProofPages[0]

    expect(proof.displayName).toBe(sampleProjectName)
    expect(proof.ticker).toBe(sampleTicker)
    expect(proof.displayName.match(/\b([A-Z]{2,8})\b/)).toBeNull()
  })

  it('ships the demo FeeProof in chain-match presentation state', () => {
    expect(sampleFeeProofPages[0].certificateStatus).toBe(
      'certificate_matches_chain_record',
    )
    expect(sampleMemoRecords[0]).toMatchObject({
      status: 'recorded',
    })
    expect(sampleMemoRecords[0].signature).toBeTruthy()
    expect(sampleMemoRecords[0].explorerUrl).toContain(
      'https://explorer.solana.com/tx/',
    )
  })

  it('keeps the certificate hero copy away from endorsement language', () => {
    const markup = renderToStaticMarkup(
      <CertificateHero
        status="certificate_matches_chain_record"
        certificateId="cert-test"
        explorerUrl="https://explorer.solana.com/tx/demo?cluster=devnet"
      />,
    ).toLowerCase()
    const forbidden = ['verified', 'guaranteed', 'audited', 'endorsed']

    for (const word of forbidden) {
      expect(markup).not.toContain(word)
    }
  })

  it('calculates non-zero fee split segments from recipient BPS', () => {
    const split = getFeeSplitSegments([walletRecipient])

    expect(split.isValid).toBe(true)
    expect(split.segments[0].width).toBe(100)
  })

  it('keeps demo FeeProof live fee data in awaiting state', () => {
    const proof = sampleFeeProofPages[0]
    const markup = renderToStaticMarkup(
      <BagsLivePanel
        liveData={{
          ok: false,
          status: 'awaiting_token_mint',
          claimEvents: [],
          message:
            'Awaiting Bags launch token mint. Certificate verification is already available.',
        }}
      />,
    )

    expect(proof.tokenMint).toBeUndefined()
    expect(proof.lifetimeFees).toBeUndefined()
    expect(proof.latestClaimEvents).toHaveLength(0)
    expect(markup).toContain('Awaiting Bags launch')
    expect(markup).not.toContain('Bags API (demo)')
  })

  it('renders connected Bags live data without changing verification copy', () => {
    const markup = renderToStaticMarkup(
      <BagsLivePanel
        liveData={{
          ok: true,
          status: 'connected',
          tokenMint: '2BRxMSGZjAgqvdq7AqqBNGVANiYHpBQMVq2KV71nTuzH',
          lifetimeFeesLamports: '1240000000',
          lifetimeFeesSol: '1.24',
          fetchedAt: '2026-05-04T00:00:00.000Z',
          message: 'Bags live fee activity is connected.',
          claimEvents: [
            {
              id: 'claim-1',
              wallet: walletRecipient.wallet ?? walletRecipient.input,
              isCreator: false,
              amountLamports: '120000000',
              amountSol: '0.12',
              signature: 'sig-1',
              timestamp: '2026-05-04T00:00:00.000Z',
            },
          ],
        }}
      />,
    )

    expect(markup).toContain('Live data connected')
    expect(markup).toContain('1.24 SOL')
    expect(markup).toContain('0.12 SOL')
    expect(markup).toContain('certificate proof')
  })
})
