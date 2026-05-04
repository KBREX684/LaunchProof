export const MEMO_PROGRAM_ID = 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr'

export function buildLaunchProofMemo({
  certificateHash,
  signerWallet,
}: {
  certificateHash: string
  signerWallet: string
}) {
  return `LaunchProof:v1:${certificateHash}:signer:${signerWallet}`
}

export function parseLaunchProofMemo(memo: string) {
  const parts = memo.split(':')

  if (parts.length !== 5 || parts[0] !== 'LaunchProof' || parts[1] !== 'v1') {
    return null
  }

  if (parts[2].length !== 64 || !/^[a-f0-9]+$/.test(parts[2])) {
    return null
  }

  if (parts[3] !== 'signer' || parts[4].length === 0) {
    return null
  }

  return {
    certificateHash: parts[2],
    signerWallet: parts[4],
  }
}

export function solanaExplorerUrl(signature: string, cluster = 'devnet') {
  return `https://explorer.solana.com/tx/${signature}?cluster=${cluster}`
}
