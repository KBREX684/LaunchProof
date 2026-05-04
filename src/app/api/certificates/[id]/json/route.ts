import { getCertificateRecord } from '@/lib/certificate-store'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params
  const certificateRecord = getCertificateRecord(id)

  if (!certificateRecord) {
    return Response.json({ error: 'Certificate not found' }, { status: 404 })
  }

  return new Response(JSON.stringify(certificateRecord.certificate, null, 2), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': `attachment; filename="launchproof-${id}.json"`,
    },
  })
}
