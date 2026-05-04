import { NextResponse } from 'next/server'
import { fetchBagsLiveData } from '@/lib/bags-live'
import { getFeeProofById } from '@/lib/mock-data'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params
  const proof = getFeeProofById(id)

  if (!proof) {
    return NextResponse.json(
      {
        ok: false,
        status: 'unavailable',
        claimEvents: [],
        message: 'FeeProof page not found.',
      },
      { status: 404 },
    )
  }

  const liveData = await fetchBagsLiveData({
    tokenMint: proof.tokenMint,
  })

  return NextResponse.json(liveData)
}
