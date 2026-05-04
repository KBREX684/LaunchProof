import { NextResponse } from 'next/server'
import {
  getCertificateRecord,
  getMemoRecordByCertificateId,
} from '@/lib/certificate-store'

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

  return NextResponse.json({
    ok: true,
    certificate: certificateRecord.certificate,
    certificateHash: certificateRecord.certificateHash,
    memoRecord: getMemoRecordByCertificateId(certificateRecord.certificate.id),
  })
}
