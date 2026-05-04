import { NextResponse } from 'next/server'
import { z } from 'zod'
import { buildBagsPreflight } from '@/lib/bags'
import {
  preflightLaunchInputSchema,
  rawPreflightRecipientSchema,
} from '@/lib/models'

const preflightRequestSchema = z.object({
  launch: preflightLaunchInputSchema,
  draftId: z.string().optional(),
  recipients: z.array(rawPreflightRecipientSchema).min(1),
})

export async function POST(request: Request) {
  const body = await request.json()
  const parsed = preflightRequestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Invalid preflight payload',
        issues: parsed.error.flatten(),
      },
      { status: 400 },
    )
  }

  const result = await buildBagsPreflight(parsed.data)

  return NextResponse.json({
    ...result,
  })
}
