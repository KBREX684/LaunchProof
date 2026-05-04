import { NextResponse } from 'next/server'
import { sha256Hex } from '@/lib/certificate'
import {
  getCertificateRecord,
  getMemoRecordByCertificateId,
} from '@/lib/certificate-store'
import { fetchMemoFromSolana } from '@/lib/solana-rpc'
import { parseLaunchProofMemo, solanaExplorerUrl } from '@/lib/solana-memo'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ id: string }>
}

type VerificationStepStatus = 'pending' | 'passed' | 'failed'

function verificationSteps({
  fetched,
  parsed,
  localHashMatches,
  signerMatches,
}: {
  fetched?: VerificationStepStatus
  parsed?: VerificationStepStatus
  localHashMatches?: VerificationStepStatus
  signerMatches?: VerificationStepStatus
}) {
  return [
    {
      id: 'fetch_rpc',
      label: 'Fetch transaction from Solana RPC',
      status: fetched ?? 'pending',
    },
    {
      id: 'parse_memo',
      label: 'Parse LaunchProof memo',
      status: parsed ?? 'pending',
    },
    {
      id: 'compare_hash',
      label: 'Compare local hash with chain hash',
      status: localHashMatches ?? 'pending',
    },
    {
      id: 'compare_signer',
      label: 'Compare memo signer with certificate signer',
      status: signerMatches ?? 'pending',
    },
  ]
}

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params
  const certificateRecord = getCertificateRecord(id)

  if (!certificateRecord) {
    return NextResponse.json(
      {
        status: 'certificate_not_found',
        localHash: null,
        chainHash: null,
        memoSignerWallet: null,
        certificateSignerWallet: null,
        signerMatches: false,
        explorerUrl: null,
        steps: verificationSteps({}),
        reason: 'Certificate not found.',
      },
      { status: 404 },
    )
  }

  const { certificate, certificateHash } = certificateRecord
  const recomputedHash = sha256Hex(certificate)
  const memoRecord = getMemoRecordByCertificateId(certificate.id)
  const url = new URL(request.url)
  const signature = url.searchParams.get('signature') ?? memoRecord?.signature

  if (!signature) {
    return NextResponse.json({
      status: 'certificate_not_found',
      localHash: recomputedHash,
      chainHash: null,
      memoSignerWallet: null,
      certificateSignerWallet: certificate.signerWallet,
      signerMatches: false,
      explorerUrl: null,
      steps: verificationSteps({}),
      reason: 'No memo transaction signature was provided.',
      certificateHash,
      chainMemo: null,
      source: 'no_chain_lookup_without_signature',
    })
  }

  let chainMemo

  try {
    chainMemo = await fetchMemoFromSolana(signature)
  } catch (error) {
    return NextResponse.json(
      {
        status: 'solana_rpc_lookup_failed',
        localHash: recomputedHash,
        chainHash: null,
        memoSignerWallet: null,
        certificateSignerWallet: certificate.signerWallet,
        signerMatches: false,
        explorerUrl: solanaExplorerUrl(signature),
        steps: verificationSteps({ fetched: 'failed' }),
        reason:
          error instanceof Error
            ? error.message
            : 'Solana RPC transaction lookup failed.',
        certificateHash,
        signature,
      },
      { status: 502 },
    )
  }

  if (!chainMemo) {
    return NextResponse.json({
      status: 'certificate_not_found',
      localHash: recomputedHash,
      chainHash: null,
      memoSignerWallet: null,
      certificateSignerWallet: certificate.signerWallet,
      signerMatches: false,
      explorerUrl: solanaExplorerUrl(signature),
      steps: verificationSteps({ fetched: 'passed', parsed: 'failed' }),
      reason: 'Transaction was not found or did not include a LaunchProof memo.',
      certificateHash,
      signature,
    })
  }

  const parsedMemo = parseLaunchProofMemo(chainMemo.memo)
  const chainHash = parsedMemo?.certificateHash
  const signerMatches = parsedMemo?.signerWallet === certificate.signerWallet
  const localHashMatches =
    certificateHash === recomputedHash && chainHash === recomputedHash
  const matches =
    localHashMatches && signerMatches

  return NextResponse.json({
    status: matches
      ? 'certificate_matches_chain_record'
      : 'certificate_hash_mismatch',
    localHash: recomputedHash,
    chainHash: chainHash ?? null,
    memoSignerWallet: parsedMemo?.signerWallet ?? null,
    certificateSignerWallet: certificate.signerWallet,
    signerMatches,
    explorerUrl: solanaExplorerUrl(signature),
    steps: verificationSteps({
      fetched: 'passed',
      parsed: parsedMemo ? 'passed' : 'failed',
      localHashMatches: localHashMatches ? 'passed' : 'failed',
      signerMatches: signerMatches ? 'passed' : 'failed',
    }),
    certificateHash,
    chainMemo,
    source: 'solana_rpc_getParsedTransaction',
  })
}
