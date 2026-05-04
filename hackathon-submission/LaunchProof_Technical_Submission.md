# LaunchProof Technical Submission

## Project Summary

LaunchProof is a Bags-native launch-time integrity layer for fee sharing.

The MVP helps a launcher preflight feeShare recipients, generate a Bags launch
intent, create a Launch-Ready Certificate, write the certificate hash to a
Solana memo transaction, and publish a public FeeProof page where anyone can
compare the displayed certificate against the on-chain memo record.

LaunchProof does not replace Bags launch. Bags remains the launch surface.
LaunchProof records and checks the launch-time feeShare intent around that flow.

## Why This Matters

Fee sharing is configured before launch, but public viewers usually inspect
tokens after launch. Post-launch activity alone does not prove what the
launch-time feeShare configuration was.

LaunchProof focuses on that gap:

- Who were the intended feeShare recipients?
- What BPS allocation was configured?
- Which wallet signed the launch intent?
- Does the public certificate still match the on-chain record?

The main proof moment is certificate verification:

1. Recompute the certificate hash from canonical JSON.
2. Fetch the Solana memo transaction through RPC.
3. Parse the LaunchProof memo.
4. Compare local hash, chain hash, and signer wallet.

## Current Implementation

### Frontend

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- Solana wallet adapter with Phantom wallet support on devnet

Primary pages:

- `/preflight`
- `/certificate/[id]`
- `/proof/[id]`

### Backend

- Next.js route handlers
- Zod request and model validation
- In-memory certificate and memo signature store
- Solana RPC verification through `@solana/web3.js`
- Bags preflight and launch intent service layer

Primary API routes:

- `POST /api/preflight`
- `GET /api/certificates`
- `POST /api/certificates`
- `GET /api/certificates/[id]`
- `GET /api/certificates/[id]/json`
- `GET /api/certificates/[id]/memo`
- `POST /api/certificates/[id]/memo`
- `GET /api/certificates/[id]/verify`
- `GET /api/certificates/schema`
- `GET /api/proofs/[id]`
- `GET /api/proofs/[id]/bags-live`

### Data Models

Core data models:

- `TokenDraft`
- `RawPreflightRecipient`
- `FeeShareRecipient`
- `PreflightCheck`
- `PreflightResult`
- `LaunchReadyCertificate`
- `SignedLaunchReadyCertificate`
- `SolanaMemoTxRecord`
- `FeeProofPage`

The certificate hash is returned beside the certificate as
`SignedLaunchReadyCertificate.certificateHash`. It is not embedded into the
certificate object itself.

## Bags Preflight and Launch Intent

### Recipient support

The MVP supports:

- Twitter handle recipients
- Direct Solana wallet recipients

Twitter recipients are resolved through the Bags fee share wallet bulk endpoint
when `BAGS_API_KEY` is configured.

Direct wallet recipients are validated locally with Solana `PublicKey`
construction. The MVP does not reject PDA-style addresses with `isOnCurve`.

### Preflight checks

LaunchProof currently checks:

- `launch_metadata` as a warning
- `creator_wallet` as an error
- `invalid_wallet` as an error
- `recipient_resolve` as an error
- `duplicate_recipient` as an error
- `missing_allocation` as an error
- `bps_total` as an error

LaunchProof requires 10000 total BPS before certificate creation.

### Bags API request shape

Twitter resolve request:

```json
{
  "items": [
    {
      "username": "alice",
      "provider": "twitter"
    }
  ]
}
```

Expected response shape:

```json
{
  "success": true,
  "response": [
    {
      "username": "alice",
      "provider": "twitter",
      "platformData": {},
      "wallet": "..."
    }
  ]
}
```

If the API key is missing or the response shape is unexpected, the affected
recipient is blocked and the certificate cannot be created.

### Launch intent URL

LaunchProof generates a Bags `/launch` URL with:

- `intent=true`
- `name`
- `ticker`
- `admin`
- `feeShareEnabled=true`
- `feeShareType=multi`
- `feeShare`

Wallet recipients are encoded for Bags as `platform: "solana"`.
Twitter recipients are encoded as `platform: "twitter"`.

### Optional live data

FeeProof treats Bags live fee data as optional post-launch context. When a
FeeProof entry has a token mint and `BAGS_API_KEY` is configured, the
`/api/proofs/[id]/bags-live` route can fetch lifetime fees and recent claim
events. If the mint or key is missing, the page shows a clear pending state and
the Solana memo verification remains unchanged.

## Certificate Flow

1. User runs `/preflight`.
2. Server resolves recipients and builds a preflight result.
3. User clicks `Create Certificate`.
4. `POST /api/certificates` re-runs preflight on the server.
5. If preflight passes, the server builds a `LaunchReadyCertificate`.
6. The certificate is validated through Zod.
7. The certificate is canonicalized.
8. SHA-256 hash is computed.
9. The certificate and hash are saved in the in-memory store.
10. The user is sent to `/certificate/[id]`.

Important implementation detail:

The server does not trust a client-provided launch intent hash or certificate
hash. It derives the final certificate from the same server-side preflight flow.

## Solana Memo Flow

Memo content:

```text
LaunchProof:v1:<hash>:signer:<wallet>
```

Memo Program:

```text
MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr
```

Write flow:

1. User opens `/certificate/[id]`.
2. `MemoActionPanel` builds a Solana memo transaction.
3. Wallet signs and sends the transaction.
4. Client waits for confirmation.
5. Client posts the signature to `POST /api/certificates/[id]/memo`.
6. Server saves the memo signature.
7. Verification is automatically triggered.

## Verification Logic

`GET /api/certificates/[id]/verify` performs the core LaunchProof check:

1. Load certificate from the store.
2. Recompute local hash with `sha256Hex(certificate)`.
3. Resolve memo signature from the query string or saved memo record.
4. Fetch the Solana transaction with `getParsedTransaction`.
5. Extract the Memo Program instruction.
6. Parse the LaunchProof memo format.
7. Compare:
   - stored certificate hash
   - recomputed local hash
   - chain hash from memo
   - certificate signer wallet
   - memo signer wallet
8. Return step-by-step verification output.

Success status:

```text
certificate_matches_chain_record
```

Mismatch status:

```text
certificate_hash_mismatch
```

Missing certificate, missing signature, RPC failures, or missing memo data return
clear failure reasons.

## Demo Checklist

### Wallet-only demo without Bags API key

1. Run the app locally.
2. Open `/preflight`.
3. Connect Phantom on devnet.
4. Use a valid Solana wallet as the recipient.
5. Set allocation to `10000`.
6. Run preflight.
7. Create certificate.
8. Send memo transaction.
9. Wait for confirmation.
10. Verify on-chain.

This path does not require `BAGS_API_KEY`.

### Twitter recipient demo with Bags API key

1. Set `BAGS_API_KEY`.
2. Open `/preflight`.
3. Add a Twitter recipient.
4. Run preflight.
5. Confirm the recipient resolves to a wallet.
6. Create certificate.
7. Continue through the memo and verification flow.

### Public proof demo

1. Open `/proof/demo-proof-1`.
2. Show the fee split and certificate hash.
3. Show the on-chain proof section.
4. Run the verification panel.

Note: the seeded demo proof now points to a real devnet memo transaction from
`/certificate/cert-1777900212875`. The verification API recomputes the local
certificate hash and compares it against the memo fetched from Solana RPC.

## Environment Variables

```bash
SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
BAGS_API_KEY=your_bags_api_key
BAGS_API_BASE_URL=https://public-api-v2.bags.fm/api/v1
```

`SOLANA_RPC_URL` is used by the server verification API.
`NEXT_PUBLIC_SOLANA_RPC_URL` is used by the wallet adapter in the browser.
`BAGS_API_KEY` is required for Twitter recipient resolve.
`BAGS_API_BASE_URL` is optional and defaults to the Bags public API base URL.

## Local Commands

```bash
npm install
npm run dev
npm run lint
npm run test
npm run build
npm run start
```

## Known MVP Limitations

- Certificate and memo data use an in-memory/local JSON store in the MVP.
- The seeded proof includes a real devnet memo signature for the demo example.
- Creating a new verification example requires a wallet-funded devnet memo
  transaction.
- Bags live fee activity is an optional post-launch layer. It can use Bags
  lifetime fees and claim events when a token mint and `BAGS_API_KEY` are
  configured, but certificate verification does not depend on live fee APIs.
- The MVP does not include a custom Solana program.
- The MVP does not replace Bags launch.
- The MVP does not enforce fee execution.
- The MVP does not claim creator affiliation or recommend tokens.

## What Makes LaunchProof Technical

LaunchProof combines a simple off-chain certificate with an on-chain memo record.

The certificate is rich enough to describe launch-time feeShare intent. The
Solana memo is minimal enough to avoid custom program complexity. The public
FeeProof page ties the two together by recomputing the certificate hash and
checking it against live RPC data.

That gives the demo a clear technical core:

```text
canonical certificate JSON -> SHA-256 hash -> Solana memo -> public comparison
```

This is the core LaunchProof primitive.
