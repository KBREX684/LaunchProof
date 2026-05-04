# LaunchProof

LaunchProof is a Bags-native launch-time integrity layer for fee sharing.

It helps a launcher preflight feeShare recipients, generate a Bags launch
intent, create a canonical Launch-Ready Certificate, write the certificate hash
to a Solana memo transaction, and publish a public FeeProof page where anyone
can compare the certificate against the on-chain memo record.

LaunchProof does not replace Bags launch, does not custody assets, and does not
promise token performance. The MVP focuses on one narrow job: make launch-time
feeShare intent publicly checkable.

Hackathon judges can find renamed submission assets in
`hackathon-submission/`, including the final 65 second demo video, subtitles,
pitch copy, technical summary, logo, and live demo flow.

## 1. Project Overview

Fee sharing is most sensitive before launch. A launcher needs to configure who
receives fees, which wallets are used, and how many basis points each recipient
gets. After launch, public activity alone does not prove what the original
launch-time feeShare intent was.

LaunchProof adds a proof layer around that moment:

1. The launcher enters token launch metadata and feeShare recipients.
2. LaunchProof runs preflight checks and resolves supported recipients.
3. The app builds a Bags launch intent URL.
4. The server creates a Launch-Ready Certificate from the same preflight result.
5. The certificate is hashed with SHA-256 using canonical JSON serialization.
6. The connected wallet writes the hash to a Solana memo transaction.
7. A public FeeProof page lets viewers re-run the hash comparison against
   Solana RPC.

## 2. Core Features

- **Bags Preflight**: validates creator wallet, recipient wallet format,
  recipient resolution, duplicate recipients, missing allocation, and 10000 BPS
  allocation.
- **BPS Repair**: normalizes or fills recipient BPS values so the fee split can
  reach the LaunchProof MVP requirement of 10000 BPS.
- **Bags Launch Intent**: generates a Bags `/launch` URL with feeShare params;
  Bags remains the launch surface.
- **Launch-Ready Certificate**: records signer wallet, resolved fee recipients,
  BPS split, Bags launch intent hash, and preflight status.
- **Canonical Hashing**: serializes certificate JSON deterministically and
  hashes it with SHA-256.
- **Solana Memo Commit**: signs a memo transaction containing the certificate
  hash and signer wallet.
- **On-chain Verification**: fetches the memo transaction through Solana RPC,
  parses the memo, recomputes the local certificate hash, and compares both
  hashes plus signer wallet.
- **Public FeeProof Page**: displays the launch-time fee split, memo evidence,
  and verification status.

## 3. Technical Architecture

### Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- Zod 4 for request and data model validation
- Vitest for unit and API behavior tests
- `@solana/web3.js` for transactions and RPC reads
- Solana wallet adapter with Phantom wallet support on devnet
- In-memory demo store for certificates and memo signatures

### Primary Routes

- `/` - product overview and demo entry
- `/preflight` - recipient input, Bags preflight, BPS repair, launch intent, and
  certificate creation
- `/certificate/[id]` - certificate JSON, Bags intent hash/URL, memo signing,
  and verification panel
- `/proof/[id]` - public FeeProof page with fee split and on-chain comparison
- `/directory` - public list of all LaunchProofed tokens, ordered by certificate
  timestamp

### API Routes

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

The core Zod models live in `src/lib/models.ts`:

- `TokenDraft`
- `RawPreflightRecipient`
- `FeeShareRecipient`
- `PreflightCheck`
- `PreflightResult`
- `LaunchReadyCertificate`
- `SignedLaunchReadyCertificate`
- `SolanaMemoTxRecord`
- `FeeProofPage`
- `BagsLiveData`

Demo records live in `src/lib/mock-data.ts`. Runtime certificate and memo data
are stored in `src/lib/certificate-store.ts` using an in-memory map. A
production version should replace this with a database-backed repository.

## 4. Certificate Flow

The certificate path is intentionally server-owned. The client does not provide
the final certificate hash.

1. The client submits:
   - `launch.tokenName`
   - `launch.tokenTicker`
   - `launch.creatorWallet`
   - `recipients[]`
2. `POST /api/preflight` runs `buildBagsPreflight()`.
3. If the user creates a certificate, `POST /api/certificates` re-runs the same
   server-side preflight rules.
4. Certificate creation is blocked unless:
   - preflight status is `preflight_passed`
   - there are no blocked recipients
   - a Bags launch intent was generated
5. `createCertificate()` builds a `LaunchReadyCertificate` with:
   - `version: "LaunchProofCertificate/v1"`
   - `launchProofVersion`
   - `projectName`
   - `tokenDraftId`
   - `tokenDraftMetadataHash`
   - resolved `feeRecipients`
   - `bpsTotal`
   - `bagsLaunchIntentHash`
   - optional `bagsLaunchIntentUrl`
   - `timestamp`
   - `signerWallet`
   - `preflight`
6. The certificate is validated with `launchReadyCertificateSchema`.
7. The server computes `certificateHash = sha256Hex(certificate)`.
8. The response returns:
   - `certificate`
   - `certificateHash`

The hash is not embedded inside the certificate object. It is returned as a
sibling field in `SignedLaunchReadyCertificate`, which avoids self-referential
hashing.

## 5. Solana Memo Verification Flow

The memo format is:

```text
LaunchProof:v1:<hash>:signer:<wallet>
```

The Memo Program ID is:

```text
MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr
```

### Writing the memo

1. `/certificate/[id]` renders `MemoActionPanel`.
2. The connected wallet builds a Solana transaction with one memo instruction.
3. The memo content is built by `buildLaunchProofMemo()`.
4. The wallet signs and sends the transaction on devnet.
5. After confirmation, the client posts the signature to
   `POST /api/certificates/[id]/memo`.
6. The server stores the memo signature with the certificate in the in-memory
   store.

### Verifying the memo

1. `GET /api/certificates/[id]/verify` loads the certificate record.
2. The server recomputes `sha256Hex(certificate)`.
3. The API uses Solana RPC `getParsedTransaction(signature)` through
   `fetchMemoFromSolana()`.
4. It extracts the Memo Program instruction.
5. It parses the memo with `parseLaunchProofMemo()`.
6. It compares:
   - recomputed local certificate hash
   - hash parsed from the Solana memo
   - signer wallet parsed from the memo
   - signer wallet stored in the certificate
7. The API returns a verification status:
   - `certificate_matches_chain_record`
   - `certificate_hash_mismatch`
   - `certificate_not_found`

If any certificate field changes after the memo is written, the recomputed hash
changes and verification no longer matches the chain record.

## 6. Bags API Integration

The Bags integration boundary lives in `src/lib/bags.ts`.

### Supported recipient inputs

- `twitter`: resolved through the Bags fee share wallet bulk endpoint.
- `wallet`: validated locally as a Solana address using `new PublicKey(value)`.
  The code does not use `PublicKey.isOnCurve`, so PDA-style Solana addresses are
  not rejected solely because they are off-curve.

### Twitter resolve request

When `BAGS_API_KEY` is set, Twitter recipients are resolved with:

```http
POST https://public-api-v2.bags.fm/api/v1/token-launch/fee-share/wallet/v2/bulk
```

Body:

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

If `BAGS_API_KEY` is missing, wallet-only demos can still pass, but Twitter
recipients will be blocked with `bags_api_key_missing`.

### Bags launch intent URL

LaunchProof generates a Bags `/launch` URL with these query params:

- `intent=true`
- `name`
- `ticker`
- `admin`
- `feeShareEnabled=true`
- `feeShareType=multi`
- `feeShare`

For the Bags URL, direct wallet recipients are encoded as:

```json
{
  "platform": "solana",
  "username": "<wallet>",
  "allocationBps": 10000
}
```

Twitter recipients are encoded as:

```json
{
  "platform": "twitter",
  "username": "alice",
  "allocationBps": 5000
}
```

LaunchProof also creates an internal resolved feeShare config for certificate
evidence. That internal config is hashed into `bagsLaunchIntentHash`, but it is
not sent as a `feeConfig` query parameter.

### Optional Bags live data

FeeProof keeps post-launch Bags data separate from the certificate. The
certificate hash and Solana memo verification do not depend on live fee APIs.

When a FeeProof entry has a `tokenMint` and `BAGS_API_KEY` is configured, the
server can fetch optional Bags context from:

- `GET /token-launch/lifetime-fees?tokenMint=...`
- `GET /fee-share/token/claim-events?tokenMint=...&mode=offset&limit=10&offset=0`

If no token mint exists yet, the public FeeProof page shows `Awaiting Bags
launch`. If the key is missing or the API is unavailable, the page shows a clear
status message and keeps the on-chain certificate verification available.

## 7. Local Development

### Requirements

- Node.js 18 or newer
- npm
- Phantom or another compatible Solana wallet for the memo demo
- Devnet SOL in the signing wallet if you want to send a real memo transaction

### Install

```bash
npm install
```

### Run the app

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### Checks

```bash
npm run lint
npm run test
npm run build
```

### Production start after build

```bash
npm run build
npm run start
```

## 8. Environment Variables

Create `.env.local` for local development when needed. A safe template is
provided in `.env.example`.

```bash
SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
BAGS_API_KEY=your_bags_api_key
BAGS_API_BASE_URL=https://public-api-v2.bags.fm/api/v1
```

### Variable reference

- `SOLANA_RPC_URL`: server-side RPC URL used by verification APIs.
- `NEXT_PUBLIC_SOLANA_RPC_URL`: browser wallet adapter endpoint. Falls back to
  Solana devnet if omitted.
- `BAGS_API_KEY`: required for Twitter handle fee-share wallet resolve and
  optional post-launch Bags live data. Wallet-only preflight and certificate
  verification do not require this key.
- `BAGS_API_BASE_URL`: optional override for the Bags public API base URL.

If no Solana RPC variables are set, the app falls back to Solana devnet through
`clusterApiUrl('devnet')`.

## 9. Deployment

The app is designed for a standard Next.js deployment, such as Vercel.

Recommended deployment steps:

1. Install dependencies with `npm install`.
2. Build with `npm run build`.
3. Set runtime environment variables:
   - `SOLANA_RPC_URL`
   - `NEXT_PUBLIC_SOLANA_RPC_URL`
   - `BAGS_API_KEY` if Twitter resolve is part of the demo
   - optional `BAGS_API_BASE_URL`
4. Start with `npm run start` or use the platform's Next.js runtime.

Important MVP deployment notes:

- Current certificate and memo persistence uses an in-memory store. Data is not
  durable across server restarts or serverless cold starts.
- For a public production deployment, replace `src/lib/certificate-store.ts`
  with a database-backed repository.
- Solana memo verification requires Node 18+ native `fetch` support.
- The demo proof seed includes a real devnet memo transaction recorded during
  demo preparation.

## 10. Demo Flow

### Fast judge walkthrough

1. Open `/` to see the product overview and demo entry points.
2. Click **Try Preflight** or open `/preflight`.
3. Connect a devnet wallet.
4. Enter token name, ticker, creator wallet, and recipients.
5. For a wallet-only demo, use a valid Solana wallet and 10000 BPS.
6. Click `Run Preflight`.
7. Review checks, resolved recipients, Bags URL params, and launch intent hash.
8. Click `Create Certificate`.
9. On `/certificate/[id]`, review the certificate hash and Bags intent hash.
10. Click `Send memo tx` with a devnet-funded wallet.
11. After confirmation, LaunchProof saves the signature and re-runs verification.
12. Open `/proof/demo-proof-1` or the generated FeeProof route to show the
    public proof experience.

### Verification moment to show

The strongest demo moment is the verification panel:

- local certificate hash is recomputed
- Solana memo transaction is fetched through RPC
- memo hash is parsed
- signer wallet is compared
- status becomes `certificate_matches_chain_record` when both hash and signer
  match

### Demo caveat

`/proof/demo-proof-1` is seeded with demo data that shows a
`certificate_matches_chain_record` state and sample fee activity. The seeded
certificate points to `/certificate/cert-1777900212875`, which contains a real
devnet memo signature recorded during demo preparation. To demonstrate a new
chain verification, create a fresh certificate and send a memo transaction with
a wallet that has devnet SOL.

## MVP Boundaries

LaunchProof does not include a custom Solana program, FeeSwap, AI agents, claim
aggregation, creator policy, or dispute workflows.

It also does not claim creator affiliation, enforce fee execution, or recommend
tokens. It records the launcher's stated feeShare intent and makes that record
publicly checkable against Solana memo data.
