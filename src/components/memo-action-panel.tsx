'use client'

import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import {
  PublicKey,
  Transaction,
  TransactionInstruction,
} from '@solana/web3.js'
import { Buffer } from 'buffer'
import { useMemo, useRef, useState } from 'react'
import {
  CertificateVerificationPanel,
  type CertificateVerificationHandle,
} from '@/components/certificate-verification-panel'
import type { LaunchReadyCertificate, SolanaMemoTxRecord } from '@/lib/models'
import { buildLaunchProofMemo, MEMO_PROGRAM_ID } from '@/lib/solana-memo'

export function MemoActionPanel({
  certificate,
  certificateHash,
  memoRecord,
}: {
  certificate: LaunchReadyCertificate
  certificateHash: string
  memoRecord?: SolanaMemoTxRecord
}) {
  const { connection } = useConnection()
  const { publicKey, sendTransaction, connected } = useWallet()
  const verificationRef = useRef<CertificateVerificationHandle>(null)
  const [signature, setSignature] = useState<string | undefined>(
    memoRecord?.signature,
  )
  const [explorerUrl, setExplorerUrl] = useState<string | undefined>(
    memoRecord?.explorerUrl,
  )
  const [message, setMessage] = useState('Connect a wallet to send the memo.')

  const memo = useMemo(
    () =>
      buildLaunchProofMemo({
        certificateHash,
        signerWallet: publicKey?.toBase58() ?? certificate.signerWallet,
      }),
    [certificateHash, certificate.signerWallet, publicKey],
  )

  const signerMatchesCertificate =
    !publicKey || publicKey.toBase58() === certificate.signerWallet

  async function sendMemo() {
    if (!publicKey) {
      setMessage('Wallet is not connected.')
      return
    }

    setMessage('Preparing memo transaction...')

    try {
      const instruction = new TransactionInstruction({
        keys: [],
        programId: new PublicKey(MEMO_PROGRAM_ID),
        data: Buffer.from(memo, 'utf8'),
      })
      const transaction = new Transaction().add(instruction)
      const txSignature = await sendTransaction(transaction, connection)

      setSignature(txSignature)
      setMessage('Memo transaction sent. Waiting for confirmation...')
      await connection.confirmTransaction(txSignature, 'confirmed')
      setMessage('Memo transaction confirmed. Saving signature...')

      const memoResponse = await fetch(
        `/api/certificates/${certificate.id}/memo`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            signature: txSignature,
            signerWallet: publicKey.toBase58(),
            memo,
          }),
        },
      )

      if (!memoResponse.ok) {
        const json = await memoResponse.json()
        throw new Error(json.error ?? 'Failed to save memo signature.')
      }

      const json = (await memoResponse.json()) as {
        memoRecord?: SolanaMemoTxRecord
      }
      setExplorerUrl(json.memoRecord?.explorerUrl)
      setMessage('Memo signature saved. Reading it back from RPC...')
      await verificationRef.current?.verify(txSignature)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to send memo.')
    }
  }

  return (
    <section className="rounded-lg border border-line bg-white p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Solana memo record</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
            The memo keeps the certificate hash on-chain without a custom Solana
            program.
          </p>
        </div>
        <button
          type="button"
          onClick={sendMemo}
          disabled={!connected}
          className="w-fit rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send memo tx
        </button>
      </div>

      <dl className="mt-6 space-y-4">
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Memo</dt>
          <dd className="mt-2 break-all rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-700">
            {memo}
          </dd>
        </div>
        {!signerMatchesCertificate ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Connected wallet differs from certificate signer. The transaction can
            still be sent, but verification will fail until the certificate is
            regenerated for this wallet.
          </div>
        ) : null}
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">
            Signature
          </dt>
          <dd className="mt-2 break-all rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-700">
            {signature ?? 'Pending'}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Status</dt>
          <dd className="mt-2 text-sm text-gray-700">{message}</dd>
        </div>
      </dl>

      <div className="mt-6">
        <CertificateVerificationPanel
          ref={verificationRef}
          certificateId={certificate.id}
          signature={signature}
          explorerUrl={explorerUrl}
        />
      </div>
    </section>
  )
}
