import { NextResponse } from 'next/server'
import { z } from 'zod'
import { buildBagsPreflight } from '@/lib/bags'
import { createCertificate } from '@/lib/certificate'
import { listCertificateRecords, saveCertificateRecord } from '@/lib/certificate-store'
import {
  preflightLaunchInputSchema,
  rawPreflightRecipientSchema,
} from '@/lib/models'

const createCertificateRequestSchema = z.object({
  projectName: z.string().trim().min(1).optional(),
  launch: preflightLaunchInputSchema,
  draftId: z.string().optional(),
  recipients: z.array(rawPreflightRecipientSchema).min(1),
})

export async function GET() {
  return NextResponse.json({
    ok: true,
    certificates: listCertificateRecords(),
  })
}

export async function POST(request: Request) {
  const body = await request.json()
  const parsed = createCertificateRequestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid certificate payload',
        issues: parsed.error.flatten(),
      },
      { status: 400 },
    )
  }

  const draftId = parsed.data.draftId ?? `draft-${Date.now()}`
  const preflightResult = await buildBagsPreflight({
    launch: parsed.data.launch,
    recipients: parsed.data.recipients,
    draftId,
  })

  if (!preflightResult.canCreateCertificate || !preflightResult.launchIntent) {
    return NextResponse.json(
      {
        ...preflightResult,
        ok: false,
        error: 'Preflight did not pass; certificate was not created.',
      },
      { status: 422 },
    )
  }

  const timestamp = new Date().toISOString()
  const draft = {
    id: draftId,
    signerWallet: preflightResult.launch.creatorWallet,
    createdAt: timestamp,
  }
  const certificate = createCertificate({
    id: `cert-${Date.now()}`,
    projectName: parsed.data.projectName ?? preflightResult.launch.tokenName,
    draft,
    recipients: preflightResult.resolvedCertificateRecipients,
    bagsLaunchIntentHash: preflightResult.launchIntent.intentHash,
    bagsLaunchIntentUrl: preflightResult.launchIntent.url,
    preflight: preflightResult.preflight,
    timestamp,
  })
  saveCertificateRecord(certificate)

  return NextResponse.json(
    {
      ok: true,
      certificate,
      bagsLaunchIntent: preflightResult.launchIntent,
      preflight: preflightResult,
      persistence: 'memory_store',
    },
    { status: 201 },
  )
}
