import { NextResponse } from 'next/server'
import { z } from 'zod'
import {
  getCertificateRecord,
  getMemoRecordByCertificateId,
  saveMemoRecord,
} from '@/lib/certificate-store'
import {
  MEMO_PROGRAM_ID,
  buildLaunchProofMemo,
  solanaExplorerUrl,
} from '@/lib/solana-memo'

const memoRecordRequestSchema = z.object({
  signature: z.string().min(1),
  signerWallet: z.string().min(1),
  memo: z.string().min(1),
  slot: z.number().int().optional(),
})

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params
  const certificateRecord = getCertificateRecord(id)

  if (!certificateRecord) {
    return NextResponse.json(
      { ok: false, error: 'Certificate not found' },
      { status: 404 },
    )
  }

  const { certificate, certificateHash } = certificateRecord
  const memoRecord =
    getMemoRecordByCertificateId(certificate.id) ?? {
      id: `memo-${certificate.id}`,
      certificateId: certificate.id,
      cluster: 'devnet' as const,
      memoProgramId: MEMO_PROGRAM_ID,
      memo: buildLaunchProofMemo({
        certificateHash,
        signerWallet: certificate.signerWallet,
      }),
      certificateHash,
      signerWallet: certificate.signerWallet,
      status: 'pending' as const,
    }

  return NextResponse.json({
    ok: true,
    memoRecord,
  })
}

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params
  const certificateRecord = getCertificateRecord(id)

  if (!certificateRecord) {
    return NextResponse.json(
      { ok: false, error: 'Certificate not found' },
      { status: 404 },
    )
  }

  const { certificate, certificateHash } = certificateRecord
  const body = await request.json()
  const parsed = memoRecordRequestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid memo record payload',
        issues: parsed.error.flatten(),
      },
      { status: 400 },
    )
  }

  const expectedMemo = buildLaunchProofMemo({
    certificateHash,
    signerWallet: parsed.data.signerWallet,
  })

  if (parsed.data.memo !== expectedMemo) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Memo content does not match LaunchProof format for this certificate hash.',
      },
      { status: 400 },
    )
  }

  const memoRecord = saveMemoRecord({
    id: `memo-${certificate.id}`,
    certificateId: certificate.id,
    cluster: 'devnet',
    memoProgramId: MEMO_PROGRAM_ID,
    memo: parsed.data.memo,
    certificateHash,
    signerWallet: parsed.data.signerWallet,
    signature: parsed.data.signature,
    slot: parsed.data.slot,
    status: 'recorded',
    explorerUrl: solanaExplorerUrl(parsed.data.signature),
    confirmedAt: new Date().toISOString(),
  })

  return NextResponse.json({
    ok: true,
    memoRecord,
    persistence: 'memory_store',
  })
}
