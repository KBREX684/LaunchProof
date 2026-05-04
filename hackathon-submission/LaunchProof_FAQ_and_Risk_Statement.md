# LaunchProof FAQ and Risk Statement

## FAQ

### What is LaunchProof?

LaunchProof is a launch-time integrity layer for Bags fee sharing. It creates a
certificate for feeShare intent, writes the certificate hash to a Solana memo
transaction, and exposes a public FeeProof page where anyone can compare the
certificate hash with the on-chain memo.

### Does LaunchProof launch tokens?

No. LaunchProof does not replace Bags. It generates a Bags launch intent URL and
sends the launcher back to Bags.

### Does LaunchProof use a custom Solana program?

No. The MVP uses the Solana Memo Program. The memo stores a readable record:

```text
LaunchProof:v1:<hash>:signer:<wallet>
```

### What does verification prove?

It proves that the displayed certificate hash matches the hash recorded in a
Solana memo transaction, and that the memo signer matches the certificate
signer.

### What does verification not prove?

It does not prove future token performance, fee revenue, recipient consent,
creator endorsement, or that Bags executed anything on LaunchProof's behalf.

### Why is this Bags-native?

LaunchProof models recipients around Bags feeShare configuration, resolves
supported recipient inputs, generates a Bags launch intent, and keeps Bags as
the launch surface.

## Risk Statement

- LaunchProof does not promise yield, revenue, returns, or token performance.
- LaunchProof does not imply creator endorsement or recipient affiliation.
- LaunchProof does not custody assets or execute fee claims.
- LaunchProof does not replace Bags launch.
- LaunchProof does not deploy a custom Solana program in this MVP.
- Current MVP persistence uses an in-memory/local JSON store; production
  deployment should replace it with a durable database.
- A certificate only represents launch-time intent and the wallet that signed
  the memo transaction.

## Recommended Public Wording

```text
LaunchProof makes Bags feeShare launch intent publicly checkable by comparing a
canonical certificate hash against a Solana memo transaction.
```

Avoid:

```text
guaranteed, endorsed, audited creator, official Bags partner, yield, revenue,
returns, trustless
```
