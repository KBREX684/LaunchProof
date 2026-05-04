import { NextResponse } from 'next/server'
import { z } from 'zod'
import { launchReadyCertificateSchema } from '@/lib/models'

export async function GET() {
  return NextResponse.json(z.toJSONSchema(launchReadyCertificateSchema))
}
