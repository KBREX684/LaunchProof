import { PublicKey } from '@solana/web3.js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildBagsPreflight,
  buildResolvedBagsPreflight,
  createBagsLaunchIntent,
  repairBpsAllocations,
} from './bags'
import { createCertificate } from './certificate'
import {
  rawPreflightRecipientSchema,
  type FeeShareRecipient,
  type PreflightLaunchInput,
} from './models'
import { sampleCertificates } from './mock-data'

const WALLET = '2BRxMSGZjAgqvdq7AqqBNGVANiYHpBQMVq2KV71nTuzH'
const SECOND_WALLET = '7UXRzFceK6NQPUrdATwpr77NQbkrAVVdyZsByEuwH1wu'

const launch: PreflightLaunchInput = {
  tokenName: 'LaunchProof Demo Token',
  tokenTicker: 'LPD',
  creatorWallet: WALLET,
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
    },
  })
}

describe('Bags preflight and launch intent', () => {
  beforeEach(() => {
    process.env.BAGS_API_KEY = 'test-bags-key'
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    delete process.env.BAGS_API_KEY
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('resolves a Twitter recipient through the documented Bags bulk API shape', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        success: true,
        response: [
          {
            username: 'alice',
            provider: 'twitter',
            platformData: { id: 'alice-id' },
            wallet: WALLET,
          },
        ],
      }),
    )

    const result = await buildBagsPreflight({
      launch,
      recipients: [
        {
          type: 'twitter',
          input: '@Alice',
          bps: 10000,
        },
      ],
      draftId: 'draft-twitter',
    })

    const fetchBody = JSON.parse(
      String(vi.mocked(fetch).mock.calls[0][1]?.body),
    ) as { items?: unknown; users?: unknown }

    expect(fetchBody).toEqual({
      items: [{ username: 'alice', provider: 'twitter' }],
    })
    expect(fetchBody.users).toBeUndefined()
    expect(result.ok).toBe(true)
    expect(result.resolvedCertificateRecipients[0]).toMatchObject({
      type: 'twitter',
      username: 'alice',
      wallet: WALLET,
      claimAuthority: WALLET,
      resolveSource: 'bags_fee_share_wallet_api',
    })
  })

  it('fails Twitter resolve clearly when BAGS_API_KEY is missing', async () => {
    delete process.env.BAGS_API_KEY

    const result = await buildBagsPreflight({
      launch,
      recipients: [
        {
          type: 'twitter',
          input: '@alice',
          bps: 10000,
        },
      ],
      draftId: 'draft-missing-key',
    })

    expect(fetch).not.toHaveBeenCalled()
    expect(result.ok).toBe(false)
    expect(result.blockedRecipients).toEqual([
      {
        id: 'recipient-1',
        input: '@alice',
        reason: 'bags_api_key_missing',
      },
    ])
    expect(
      result.preflight.checks.find((check) => check.code === 'recipient_resolve')
        ?.passed,
    ).toBe(false)
  })

  it('rejects undocumented Bags response shapes instead of guessing fields', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        responses: [
          {
            user: { userName: 'alice' },
            wallet: WALLET,
          },
        ],
      }),
    )

    const result = await buildBagsPreflight({
      launch,
      recipients: [
        {
          type: 'twitter',
          input: '@alice',
          bps: 10000,
        },
      ],
      draftId: 'draft-shape',
    })

    expect(result.ok).toBe(false)
    expect(result.blockedRecipients[0].reason).toBe('bags_api_unexpected_shape')
  })

  it('accepts PDA addresses as direct wallet recipients', async () => {
    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from('launchproof')],
      new PublicKey('11111111111111111111111111111111'),
    )
    const pdaWallet = pda.toBase58()

    expect(PublicKey.isOnCurve(pda.toBytes())).toBe(false)

    const result = await buildBagsPreflight({
      launch: {
        ...launch,
        creatorWallet: pdaWallet,
      },
      recipients: [
        {
          type: 'wallet',
          input: pdaWallet,
          bps: 10000,
        },
      ],
      draftId: 'draft-pda',
    })

    expect(result.ok).toBe(true)
    expect(result.resolvedCertificateRecipients[0]).toMatchObject({
      wallet: pdaWallet,
      claimAuthority: pdaWallet,
      platform: 'solana',
      resolveSource: 'direct_wallet',
    })
    expect(result.bagsFeeShare[0]).toMatchObject({
      platform: 'solana',
      username: pdaWallet,
    })
  })

  it('rejects unsupported recipient types at schema boundary', () => {
    expect(
      rawPreflightRecipientSchema.safeParse({
        type: 'telegram',
        input: 'alice',
        bps: 10000,
      }).success,
    ).toBe(false)
  })

  it('returns explicit checks for wallet and BPS errors without fee mode filler', async () => {
    const result = await buildBagsPreflight({
      launch,
      recipients: [
        {
          type: 'wallet',
          input: 'not-a-wallet',
          bps: 2500,
        },
      ],
      draftId: 'draft-errors',
    })
    const checkCodes = result.preflight.checks.map((check) => check.code)

    expect(result.ok).toBe(false)
    expect(checkCodes).not.toContain('fee_mode_compatibility')
    expect(checkCodes).not.toContain('unsupported_platform')
    expect(
      result.preflight.checks.find((check) => check.code === 'invalid_wallet')
        ?.passed,
    ).toBe(false)
    expect(
      result.preflight.checks.find((check) => check.code === 'bps_total')
        ?.passed,
    ).toBe(false)
  })

  it('keeps launch metadata as a warning that does not block certificates', async () => {
    const result = await buildBagsPreflight({
      launch: {
        ...launch,
        tokenTicker: 'LP',
      },
      recipients: [
        {
          type: 'wallet',
          input: WALLET,
          bps: 10000,
        },
      ],
      draftId: 'draft-warning',
    })
    const metadataCheck = result.preflight.checks.find(
      (check) => check.code === 'launch_metadata',
    )

    expect(metadataCheck).toMatchObject({
      severity: 'warning',
      passed: false,
    })
    expect(result.preflight.status).toBe('preflight_passed')
    expect(result.ok).toBe(true)
  })

  it('repairs common BPS allocation mistakes deterministically', () => {
    expect(
      repairBpsAllocations([
        { type: 'wallet', input: 'a', bps: 4000 },
        { type: 'wallet', input: 'b' },
      ]).recipients.map((recipient) => recipient.bps),
    ).toEqual([4000, 6000])

    expect(
      repairBpsAllocations([
        { type: 'wallet', input: 'a', bps: 1 },
        { type: 'wallet', input: 'b', bps: 3 },
      ]).recipients.map((recipient) => recipient.bps),
    ).toEqual([2500, 7500])

    expect(
      repairBpsAllocations([
        { type: 'wallet', input: 'a', bps: 0 },
        { type: 'wallet', input: 'b', bps: 0 },
        { type: 'wallet', input: 'c', bps: 0 },
      ]).recipients.map((recipient) => recipient.bps),
    ).toEqual([3334, 3333, 3333])
  })

  it('builds an official Bags launch intent URL without feeConfig query params', () => {
    const recipients: FeeShareRecipient[] = [
      {
        id: 'recipient-1',
        draftId: 'draft-launch',
        type: 'wallet',
        input: WALLET,
        wallet: WALLET,
        claimAuthority: WALLET,
        bps: 10000,
        resolveStatus: 'resolved',
        resolveSource: 'direct_wallet',
      },
    ]
    const intent = createBagsLaunchIntent({
      launch,
      recipients,
    })
    const url = new URL(intent.url)
    const feeShare = JSON.parse(url.searchParams.get('feeShare') ?? '[]')

    expect(url.origin).toBe('https://bags.fm')
    expect(url.pathname).toBe('/launch')
    expect(url.searchParams.get('intent')).toBe('true')
    expect(url.searchParams.get('name')).toBe(launch.tokenName)
    expect(url.searchParams.get('ticker')).toBe(launch.tokenTicker)
    expect(url.searchParams.has('feeConfig')).toBe(false)
    expect(feeShare).toEqual([
      {
        allocationBps: 10000,
        platform: 'solana',
        username: WALLET,
      },
    ])

    const changedIntent = createBagsLaunchIntent({
      launch,
      recipients: [
        {
          ...recipients[0],
          wallet: SECOND_WALLET,
          claimAuthority: SECOND_WALLET,
          input: SECOND_WALLET,
        },
      ],
    })

    expect(changedIntent.intentHash).not.toBe(intent.intentHash)
  })

  it('writes the server-generated launch intent hash into the certificate', async () => {
    const result = await buildBagsPreflight({
      launch,
      recipients: [
        {
          type: 'wallet',
          input: WALLET,
          bps: 10000,
        },
      ],
      draftId: 'draft-cert',
    })
    const certificate = createCertificate({
      id: 'cert-bags-1',
      projectName: launch.tokenName,
      draft: {
        id: 'draft-cert',
        signerWallet: launch.creatorWallet,
        createdAt: '2026-05-04T00:00:00.000Z',
      },
      recipients: result.resolvedCertificateRecipients,
      bagsLaunchIntentHash: result.launchIntentHash ?? '',
      bagsLaunchIntentUrl: result.launchIntentUrl,
      preflight: result.preflight,
      timestamp: '2026-05-04T00:00:00.000Z',
    })

    expect(result.ok).toBe(true)
    expect(certificate.certificate.bagsLaunchIntentHash).toBe(
      result.launchIntentHash,
    )
    expect(certificate.certificate.bagsLaunchIntentUrl).toBe(
      result.launchIntentUrl,
    )
  })

  it('keeps mock certificates on the same preflight shape as buildBagsPreflight', () => {
    const sampleCertificate = sampleCertificates[0].certificate
    const rebuilt = buildResolvedBagsPreflight({
      launch,
      recipients: sampleCertificate.feeRecipients,
    })

    expect(sampleCertificate.preflight.checks.map((check) => check.code)).toEqual(
      rebuilt.preflight.checks.map((check) => check.code),
    )
  })
})
