# LaunchProof Hackathon Submission Copy

## One-Line Short Description

LaunchProof is the launch-time integrity layer for Bags fee sharing: proof
before launch, trust after trade.

## 30 Second Pitch

LaunchProof is a Bags-native integrity layer for fee sharing.

Before a token launch, the launcher runs preflight, resolves feeShare
recipients, checks the BPS split, and generates a Bags launch intent. LaunchProof
then creates a Launch-Ready Certificate, hashes it with SHA-256, and writes that
hash into a wallet-signed Solana memo transaction.

After launch, anyone can open the FeeProof page, recompute the certificate hash,
read the Solana memo from RPC, and compare local hash, chain hash, and signer
wallet. LaunchProof does not replace Bags or promise outcomes. It makes
launch-time feeShare intent publicly checkable.

## 3 Minute Demo Script

### 0:00 - 0:25 Problem

Today I am demoing LaunchProof, a launch-time integrity layer for Bags fee
sharing.

FeeShare configuration matters most before launch: who the recipients are, how
many basis points each recipient gets, and which wallet signed the intent. After
launch, public activity alone does not prove what the original launch-time
intent was.

LaunchProof adds that missing proof layer.

### 0:25 - 1:05 Preflight

We start on the Preflight page.

The launcher enters token name, ticker, creator wallet, and feeShare
recipients. For the MVP, LaunchProof supports Twitter handles and Solana wallet
addresses.

I run preflight. LaunchProof checks BPS total, duplicate recipients, invalid
wallets, missing allocation, and recipient resolution. The demo split is 6000
BPS and 4000 BPS, totaling 10000.

LaunchProof also prepares a Bags launch intent URL. It does not launch the
token. It creates a Bags-native handoff.

### 1:05 - 1:45 Create Certificate

Next, I create the Launch-Ready Certificate.

The certificate contains the project display name, signer wallet, resolved fee
recipients, BPS split, preflight result, and Bags launch intent hash.

The certificate is canonicalized and hashed with SHA-256. If any field changes
later, the hash changes.

### 1:45 - 2:25 Solana Memo Record

Now the connected wallet signs a Solana memo transaction.

The memo format is intentionally readable:

```text
LaunchProof:v1:<hash>:signer:<wallet>
```

No custom Solana program is needed for this MVP. The memo records the
certificate hash on-chain.

### 2:25 - 3:00 Public Verification

Finally, we open the public FeeProof page.

LaunchProof recomputes the certificate hash, fetches the memo transaction from
Solana RPC, parses the memo, and compares local hash, chain hash, and signer
wallet.

When they match, viewers can see that the public certificate is consistent with
the launch-time on-chain record.

## Long Description

LaunchProof solves a narrow but important problem in Bags fee sharing:
launch-time intent is hard to prove after the fact.

A launcher can configure feeShare recipients before launch, but viewers usually
cannot independently check whether the displayed configuration matches the
launch-time intent. Post-launch activity does not prove the original recipient
set, BPS split, or signer wallet.

LaunchProof adds a lightweight proof layer around the Bags workflow:

1. The launcher enters token metadata, creator wallet, recipients, and BPS
   split.
2. LaunchProof runs preflight checks for allocation errors, duplicate
   recipients, invalid wallets, and unresolved recipients.
3. LaunchProof resolves supported recipients into a Bags-compatible feeShare
   configuration.
4. The app generates a Bags launch intent URL without replacing Bags.
5. LaunchProof creates a canonical Launch-Ready Certificate.
6. The certificate is serialized deterministically and hashed with SHA-256.
7. The connected wallet writes the certificate hash into a Solana memo
   transaction.
8. The public FeeProof page lets anyone recompute the certificate hash, fetch
   the memo transaction, and compare the local certificate hash with the chain
   record.

The result is a public, tamper-evident record of launch-time feeShare intent.

## Why Bags-Native

LaunchProof does not try to become a launchpad. Bags remains the launch surface.

LaunchProof is Bags-native because it:

- models recipients around Bags feeShare configuration;
- resolves supported recipient inputs before launch;
- generates a Bags launch intent URL;
- stores the same feeShare split in the certificate;
- makes the launch-time intent publicly checkable after launch.

The product boundary is deliberate: Bags handles launch. LaunchProof records
and verifies the feeShare intent around that launch.

## What Makes It Innovative

Most fee tooling starts after launch. LaunchProof starts before launch.

The innovation is the combination of:

- launch-time feeShare preflight;
- canonical certificate generation;
- SHA-256 hash commitment;
- wallet-signed Solana memo record;
- public FeeProof verification;
- Bags launch intent handoff.

If the certificate changes, the hash changes. If the memo does not match, the
public page shows a mismatch. If it matches, viewers can independently check
that the displayed certificate is consistent with the on-chain memo record.

## MVP Completed

- Next.js app with Home, Preflight, Certificate, FeeProof, and Directory pages.
- Wallet-only and Twitter-capable recipient input path.
- BPS preflight checks and BPS repair.
- Bags launch intent URL generation.
- Launch-Ready Certificate schema and SHA-256 certificate hash.
- Solana memo transaction writing.
- Solana RPC memo readback and certificate verification.
- Public FeeProof page and Directory.
- Final demo video, technical submission docs, logo, banner, screenshots, and
  verifiable devnet certificate example.

## Future Roadmap

- Durable database-backed certificate store.
- Production deployment with stable public certificate URLs.
- More recipient platforms if Bags supports them.
- Optional Bags live data display when a token mint and API key are attached,
  without changing the certificate proof model.
- Public API for third-party certificate verification.

## Twitter / X Launch Thread

1/ Introducing LaunchProof.

A Bags-native launch-time integrity layer for fee sharing. It helps launchers
record feeShare intent before launch, then lets anyone check that certificate
against a Solana memo record after launch.

2/ Fee sharing has a launch-time proof problem.

After launch, public data may show activity, but it does not prove what the
feeShare configuration looked like before launch.

3/ LaunchProof turns that launch-time intent into a certificate.

The launcher runs preflight, resolves supported recipients, checks BPS
allocation, and generates a Bags launch intent.

4/ The certificate is hashed with SHA-256.

If any field changes later, the hash changes too.

5/ The launcher signs a Solana memo transaction containing:

```text
LaunchProof:v1:<hash>:signer:<wallet>
```

No custom Solana program. No custody. Just a public on-chain record of the
certificate hash.

6/ The FeeProof page recalculates the certificate hash, fetches the Solana memo
transaction, parses the memo, and compares local hash, chain hash, and signer
wallet.

7/ LaunchProof does not replace Bags.

It generates a Bags launch intent and sends the launcher back to Bags. Bags
handles launch. LaunchProof adds the proof layer around feeShare intent.

8/ This is not a performance promise, not a creator endorsement layer, and not
another fee dashboard.

It is a focused integrity tool for launch-time feeShare intent.

9/ LaunchProof proves feeShare intent before launch and makes it publicly
checkable after launch.

Built for the Bags ecosystem.

## Demo Video Narration

LaunchProof records Bags fee-share intent before launch.

The launcher opens Preflight with token data, a creator wallet, and two Solana
recipients.

Preflight checks BPS total, wallet validity, duplicates, and missing allocation.

The 6000 / 4000 basis point split passes, and produces a Bags intent hash.

LaunchProof creates a Launch-Ready Certificate with its own SHA-256 certificate
hash.

The certificate stores the launch-time split, the Bags intent hash, and the
signer wallet.

The launcher signs a Solana Memo transaction. No custom Solana program is
needed.

Verification reads the memo from Solana RPC and recomputes the local certificate
hash.

The chain hash matches the local hash, and the memo signer matches the
certificate.

FeeProof makes that evidence public: fee split, memo transaction, and
verification status.

The Directory lists tokens whose certificate matches the chain record.
