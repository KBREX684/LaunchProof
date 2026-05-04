import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  fetchBagsLiveData,
  lamportsToSolString,
  readClaimEventsResponse,
  readLifetimeFeesResponse,
} from './bags-live'

const TOKEN_MINT = '2BRxMSGZjAgqvdq7AqqBNGVANiYHpBQMVq2KV71nTuzH'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
    },
  })
}

describe('Bags live data adapter', () => {
  beforeEach(() => {
    process.env.BAGS_API_KEY = 'test-bags-key'
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    delete process.env.BAGS_API_KEY
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('returns awaiting_token_mint without calling Bags when no token mint exists', async () => {
    const result = await fetchBagsLiveData({})

    expect(fetch).not.toHaveBeenCalled()
    expect(result).toMatchObject({
      ok: false,
      status: 'awaiting_token_mint',
      claimEvents: [],
    })
  })

  it('returns not_configured without calling Bags when BAGS_API_KEY is missing', async () => {
    delete process.env.BAGS_API_KEY

    const result = await fetchBagsLiveData({
      tokenMint: TOKEN_MINT,
    })

    expect(fetch).not.toHaveBeenCalled()
    expect(result).toMatchObject({
      ok: false,
      status: 'not_configured',
      tokenMint: TOKEN_MINT,
      claimEvents: [],
    })
  })

  it('parses official lifetime fees and claim events response shapes', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse({
          success: true,
          response: '1240000000',
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          success: true,
          response: {
            events: [
              {
                wallet: TOKEN_MINT,
                isCreator: false,
                amount: '120000000',
                signature: 'claim-signature',
                timestamp: '2026-05-04T00:00:00.000Z',
              },
            ],
          },
        }),
      )

    const result = await fetchBagsLiveData({
      tokenMint: TOKEN_MINT,
    })
    const lifetimeUrl = new URL(String(vi.mocked(fetch).mock.calls[0][0]))
    const claimEventsUrl = new URL(String(vi.mocked(fetch).mock.calls[1][0]))

    expect(lifetimeUrl.pathname).toContain('/token-launch/lifetime-fees')
    expect(lifetimeUrl.searchParams.get('tokenMint')).toBe(TOKEN_MINT)
    expect(claimEventsUrl.pathname).toContain('/fee-share/token/claim-events')
    expect(claimEventsUrl.searchParams.get('mode')).toBe('offset')
    expect(claimEventsUrl.searchParams.get('limit')).toBe('10')
    expect(result).toMatchObject({
      ok: true,
      status: 'connected',
      tokenMint: TOKEN_MINT,
      lifetimeFeesLamports: '1240000000',
      lifetimeFeesSol: '1.24',
    })
    expect(result.claimEvents[0]).toMatchObject({
      wallet: TOKEN_MINT,
      amountLamports: '120000000',
      amountSol: '0.12',
      signature: 'claim-signature',
    })
  })

  it('marks 400/404 Bags responses as token_not_launched', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ success: false }, 404))
      .mockResolvedValueOnce(jsonResponse({ success: false }, 404))

    const result = await fetchBagsLiveData({
      tokenMint: TOKEN_MINT,
    })

    expect(result.status).toBe('token_not_launched')
  })

  it('returns unavailable for unexpected live API shapes without throwing', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ success: true, response: 123 }))
      .mockResolvedValueOnce(jsonResponse({ success: true, response: [] }))

    const result = await fetchBagsLiveData({
      tokenMint: TOKEN_MINT,
    })

    expect(result).toMatchObject({
      ok: false,
      status: 'unavailable',
      claimEvents: [],
    })
  })

  it('exposes small pure parsers for deterministic adapter tests', () => {
    expect(lamportsToSolString('1000000000')).toBe('1')
    expect(lamportsToSolString('1000000010')).toBe('1.00000001')
    expect(readLifetimeFeesResponse({ success: true, response: '42' })).toBe(
      '42',
    )
    expect(
      readClaimEventsResponse({
        success: true,
        response: {
          events: [
            {
              wallet: TOKEN_MINT,
              isCreator: true,
              amount: '42',
              signature: 'sig',
              timestamp: '2026-05-04T00:00:00.000Z',
            },
          ],
        },
      })?.[0],
    ).toMatchObject({
      wallet: TOKEN_MINT,
      amount: '42',
    })
  })
})
