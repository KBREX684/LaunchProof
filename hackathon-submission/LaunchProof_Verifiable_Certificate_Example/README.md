# Verifiable Certificate Example

This folder contains a real LaunchProof certificate example recorded on Solana
devnet during the demo preparation flow.

## Files

- `certificate.json` - the Launch-Ready Certificate JSON.
- `certificate_hash_and_memo.txt` - certificate hash, memo content, and signer.
- `solana_memo_tx.txt` - Solana Explorer transaction link and signature.
- `verification_page.txt` - local verification page link.
- `feeproof_page.txt` - local public FeeProof page link.

## Verification Claim

The certificate hash is:

```text
91f9aed8339865c605f4f89e409062e83630f3c44a591e4fe90bad7416064499
```

The Solana memo transaction contains:

```text
LaunchProof:v1:91f9aed8339865c605f4f89e409062e83630f3c44a591e4fe90bad7416064499:signer:AHJZHQdMr7qFuxKN4j5gzTHs5jmYWrc5yCh8q86wErKs
```

The signer wallet in the memo matches the signer wallet stored in the
certificate.

## How To Check

1. Open the Explorer link in `solana_memo_tx.txt`.
2. Confirm the transaction is on Solana devnet.
3. Inspect the Memo Program instruction.
4. Confirm the memo hash equals the certificate hash above.
5. Run the app locally and open the verification page in
   `verification_page.txt`.

LaunchProof verification recomputes the local certificate hash, reads the memo
transaction from Solana RPC, parses the memo, and compares hash plus signer.
