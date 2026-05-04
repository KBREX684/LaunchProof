import { NextResponse } from 'next/server'
import {
  getCertificateRecord,
  getMemoRecordByCertificateId,
} from '@/lib/certificate-store'
import { getFeeProofById, getTokenDraftById } from '@/lib/mock-data'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params
  const proof = getFeeProofById(id)

  if (!proof) {
    return NextResponse.json(
      { ok: false, error: 'FeeProof page not found' },
      { status: 404 },
    )
  }

  const certificateRecord = getCertificateRecord(proof.certificateId)
  const tokenDraft = getTokenDraftById(proof.draftId)

  return NextResponse.json({
    ok: true,
    proof,
    tokenDraft,
    certificate: certificateRecord?.certificate,
    certificateHash: certificateRecord?.certificateHash,
    memoRecord: certificateRecord
      ? getMemoRecordByCertificateId(certificateRecord.certificate.id)
      : undefined,
  })
}
