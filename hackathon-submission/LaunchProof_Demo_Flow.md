# LaunchProof Demo Flow

Recommended live path:

1. Open `/` and introduce LaunchProof as a Bags-native launch-time integrity
   layer.
2. Open `/preflight`.
3. Show token name, ticker, creator wallet, and two Solana wallet recipients.
4. Click `Run Preflight`.
5. Show passing checks, resolved wallets, Bags launch intent params, and launch
   intent hash.
6. Click `Create Certificate`.
7. On `/certificate/[id]`, show certificate hash, Bags intent hash, signer
   wallet, and fee split.
8. Click `Send memo tx` and approve the devnet Memo transaction.
9. Show the verification panel:
   - local certificate hash recomputed
   - Solana memo transaction fetched from RPC
   - chain hash parsed from memo
   - signer wallet compared
   - status matches when hash and signer match
10. Open `/proof/demo-proof-1` and show the public FeeProof surface.
11. Open `/directory` briefly as the discovery surface.

Core judge sentence:

```text
LaunchProof does not ask viewers to trust our server. It recomputes the
certificate hash and compares it with the hash stored in a Solana memo
transaction.
```

MVP boundaries:

- No custom Solana program.
- No FeeSwap.
- No AI agent.
- No claim aggregator.
- No creator endorsement claim.
- No yield or revenue promise.
