import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import {
  clusterApiUrl,
  Connection,
  type ParsedInstruction,
  type PartiallyDecodedInstruction,
} from '@solana/web3.js'
import bs58 from 'bs58'
import { MEMO_PROGRAM_ID } from './solana-memo'

type ParsedOrDecodedInstruction = ParsedInstruction | PartiallyDecodedInstruction

type ParsedInstructionJson = {
  programId?: string
  parsed?: unknown
  data?: string
}

type SolanaGetTransactionResponse = {
  result?: {
    slot: number
    blockTime?: number | null
    transaction?: {
      message?: {
        instructions?: ParsedInstructionJson[]
      }
    }
  } | null
}

export type ChainMemoRecord = {
  signature: string
  slot: number
  blockTime: number | null | undefined
  memo: string
}

function getSolanaRpcUrl() {
  return (
    process.env.SOLANA_RPC_URL ??
    process.env.NEXT_PUBLIC_SOLANA_RPC_URL ??
    clusterApiUrl('devnet')
  )
}

function assertNativeFetch() {
  if (typeof fetch !== 'function') {
    throw new Error(
      'Solana RPC verification requires Node 18+ native fetch support.',
    )
  }
}

function readMemoInstruction(instruction: ParsedOrDecodedInstruction) {
  if (instruction.programId.toBase58() !== MEMO_PROGRAM_ID) {
    return null
  }

  if ('parsed' in instruction) {
    if (typeof instruction.parsed === 'string') {
      return instruction.parsed
    }

    if (
      instruction.parsed &&
      typeof instruction.parsed === 'object' &&
      'memo' in instruction.parsed
    ) {
      return String(instruction.parsed.memo)
    }
  }

  if ('data' in instruction && typeof instruction.data === 'string') {
    return Buffer.from(bs58.decode(instruction.data)).toString('utf8')
  }

  return null
}

function readMemoInstructionJson(instruction: ParsedInstructionJson) {
  if (instruction.programId !== MEMO_PROGRAM_ID) {
    return null
  }

  if (typeof instruction.parsed === 'string') {
    return instruction.parsed
  }

  if (
    instruction.parsed &&
    typeof instruction.parsed === 'object' &&
    'memo' in instruction.parsed
  ) {
    return String(instruction.parsed.memo)
  }

  if (typeof instruction.data === 'string') {
    return Buffer.from(bs58.decode(instruction.data)).toString('utf8')
  }

  return null
}

function assertSafeSignature(signature: string) {
  try {
    if (bs58.decode(signature).length !== 64) {
      throw new Error('Invalid Solana transaction signature.')
    }
  } catch {
    throw new Error('Invalid Solana transaction signature.')
  }
}

function fetchTransactionWithPowerShell(signature: string) {
  assertSafeSignature(signature)

  const body = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'getTransaction',
    params: [
      signature,
      {
        encoding: 'jsonParsed',
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0,
      },
    ],
  })
  const output = execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      "$body = [Console]::In.ReadToEnd(); Invoke-RestMethod -Uri $env:LAUNCHPROOF_SOLANA_RPC_URL -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 30 | ConvertTo-Json -Depth 64 -Compress",
    ],
    {
      encoding: 'utf8',
      env: {
        ...process.env,
        LAUNCHPROOF_SOLANA_RPC_URL: getSolanaRpcUrl(),
      },
      input: body,
      maxBuffer: 1024 * 1024 * 4,
      timeout: 35_000,
      windowsHide: true,
    },
  )

  return JSON.parse(output) as SolanaGetTransactionResponse
}

function readChainMemoFromJson(
  signature: string,
  response: SolanaGetTransactionResponse,
): ChainMemoRecord | null {
  const transaction = response.result

  if (!transaction) {
    return null
  }

  const instructions =
    transaction.transaction?.message?.instructions ?? []

  for (const instruction of instructions) {
    const memo = readMemoInstructionJson(instruction)

    if (memo) {
      return {
        signature,
        slot: transaction.slot,
        blockTime: transaction.blockTime,
        memo,
      }
    }
  }

  return null
}

function fetchMemoFromSolanaWithPowerShell(signature: string) {
  return readChainMemoFromJson(signature, fetchTransactionWithPowerShell(signature))
}

export async function fetchMemoFromSolana(
  signature: string,
): Promise<ChainMemoRecord | null> {
  assertNativeFetch()

  const connection = new Connection(getSolanaRpcUrl(), 'confirmed')
  let transaction

  try {
    transaction = await connection.getParsedTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0,
    })
  } catch (error) {
    try {
      return fetchMemoFromSolanaWithPowerShell(signature)
    } catch {
      throw error
    }
  }

  if (!transaction) {
    return null
  }

  for (const instruction of transaction.transaction.message.instructions) {
    const memo = readMemoInstruction(instruction)

    if (memo) {
      return {
        signature,
        slot: transaction.slot,
        blockTime: transaction.blockTime,
        memo,
      }
    }
  }

  return null
}
