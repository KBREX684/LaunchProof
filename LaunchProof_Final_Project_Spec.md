# LaunchProof Final Project Spec

## 0. Final Decision

**Project to build:** LaunchProof

**Do not build:** FeeSwap

LaunchProof is the better hackathon project because it is Bags-native, feasible in a 4-week MVP window, safer from a legal perspective, and now has a real differentiator: a verifiable launch-time feeShare certificate recorded through a Solana memo transaction.

FeeSwap is the bigger and more provocative idea, but it is not the better competition project. It introduces high securities-law risk, marketplace cold start, fee stream enforcement problems, and execution complexity that are not suitable for this hackathon window.

## 1. Product Name

**LaunchProof**

Rejected names:

- **FeeProof:** too close to a post-launch dashboard or fee report.
- **FeeLock:** sounds like the product locks or controls fees, which it does not.

LaunchProof is clearer because it anchors the product to the launch moment. The project proves feeShare intent before the token is launched, then provides a public proof page after trading begins.

## 2. One-Line Positioning

**English:**

LaunchProof is the launch-time integrity layer for Bags fee sharing: proof before launch, trust after trade.

**Chinese:**

LaunchProof 是 Bags fee sharing 的发币时完整性证明层：发币前证明分账配置，交易后公开验证费用流向。

## 3. Core Thesis

Bags fee sharing allows launchers to route trading fees to creators, collaborators, platforms, or social identities. But the launch moment is fragile:

- creator usernames can be mistyped
- wallet addresses can be wrong
- BPS splits can be invalid or unclear
- feeMode can conflict with feeShare
- public users cannot easily verify what was intended before launch
- post-launch fee data alone does not prove launch-time integrity

LaunchProof solves this by adding a voluntary, verifiable trust layer around the launch process.

## 4. What LaunchProof Does

LaunchProof does three things only:

1. **Auto-config**
   - Resolve Twitter handles or Solana wallets into fee recipients.
   - Help launchers construct a valid feeShare configuration.

2. **Preflight + Certificate**
   - Check the feeShare config before launch.
   - Generate a LaunchProof certificate.
   - Hash the certificate data.
   - Ask the launcher wallet to sign.
   - Record the hash or certificate CID through a Solana memo transaction.

3. **Public FeeProof Page + Directory**
   - Show the launch certificate in a human-readable page.
   - Show Bags API-backed fee data after trading begins.
   - List LaunchProofed tokens in a public directory to create social proof.

## 5. What LaunchProof Is Not

LaunchProof is not:

- a fee dashboard
- a claim aggregator
- a creator OS
- an AI agent
- a holder dividend product
- a fee stream marketplace
- an investment tool
- a copyright verification system
- a creator endorsement system
- a full Bags launchpad replacement

LaunchProof does not promise yield, predict revenue, verify ownership, or claim that a creator endorsed a token.

## 6. MVP Scope

The MVP should implement one tight working loop:

1. User creates a token draft.
2. User adds fee recipients by Twitter handle or Solana wallet.
3. LaunchProof resolves recipients where possible.
4. User enters BPS split.
5. LaunchProof runs preflight checks.
6. User fixes invalid split or missing data.
7. LaunchProof generates a certificate JSON.
8. LaunchProof hashes the certificate.
9. User signs and sends a Solana memo transaction.
10. LaunchProof generates a Bags launch intent.
11. User launches on Bags.
12. LaunchProof displays a public FeeProof page.
13. Token appears in the LaunchProof Directory.

## 7. P0 Features

### 7.1 FeeShare Auto-Config

Inputs:

- token draft name
- ticker
- image URL or upload
- description
- recipient type: Twitter handle or Solana wallet
- BPS split

Outputs:

- structured feeShare config
- resolved recipient identities
- Bags launch intent parameters

### 7.2 Launch Preflight

Checks:

- BPS total is valid
- no negative or empty BPS
- recipient is not duplicated
- wallet address is valid
- supported platform is used
- feeMode is compatible with feeShare
- launch intent can be generated

The preflight should feel like a co-pilot, not a spreadsheet validator. It should help the launcher make the configuration correct.

### 7.3 LaunchProof Certificate

Certificate fields:

- project name
- token draft metadata hash
- fee recipients
- BPS split
- resolved platform / username / wallet
- generated Bags launch intent hash
- timestamp
- signer wallet
- preflight check result
- LaunchProof version

Implementation:

- serialize certificate JSON
- compute SHA-256 hash
- optionally upload JSON to IPFS or store server-side
- send Solana memo transaction with readable prefix:

```text
LaunchProof:v1:<certificate_hash>:signer:<wallet>
```

This memo transaction is the core differentiator. It turns LaunchProof from a UI wrapper into a verifiable integrity layer.

### 7.4 Certificate Verification

Verification flow:

1. Load certificate JSON.
2. Recompute hash.
3. Fetch Solana memo transaction.
4. Compare chain memo hash with local hash.
5. Display verification status.

The demo must show verification, not only generation.

### 7.5 Bags Launch Intent Generator

After certificate generation, LaunchProof creates a Bags launch intent URL with the validated feeShare config.

LaunchProof does not replace Bags launch. It sends the launcher to Bags with safer, cleaner inputs.

### 7.6 FeeProof Page

One token gets one public FeeProof page.

The page should be one-screen, readable, and shareable.

Required elements:

- token logo / name / ticker
- fee recipients and BPS split
- LaunchProof certificate status
- Solana memo transaction link
- Bags API data source and last updated time
- lifetime fees
- latest claim events

Avoid complex analytics tabs. The page is a proof page, not a dashboard.

### 7.7 LaunchProof Directory

The Directory is the minimum growth loop.

It lists tokens that have LaunchProof certificates:

- logo
- token name
- certificate status
- launch date
- FeeProof link

Why it matters:

- launchers get social proof
- users can ask why a token is not LaunchProofed
- each new LaunchProofed token helps advertise the standard

## 8. P1 Features

- one-click BPS repair
- shareable image / X card for FeeProof page
- static fee split visualization
- real Bags token demo case
- README architecture diagram

## 9. Do Not Build in MVP

Do not build:

- Fee Simulator
- creator revenue predictions
- creator claim dashboard
- creator dispute system
- verified / official endorsement badges
- creator policy registry
- full multi-platform identity layer
- full Solana program
- marketplace
- fee stream trading
- holder rewards
- AI assistant

## 10. Bags-Native Integration

LaunchProof should use or prepare to use:

- Bags Launch Intent
- Bags feeShare configuration
- Bags fee share wallet lookup by platform and username
- Bags lifetime fees
- Bags claim events
- Bags claimable positions or official claim flow links
- Bags token launch experience

The project should be framed as a Bags-native launch integrity layer, not a generic Web3 tool.

## 11. Competitive Differentiation

Known or likely Bags Hackathon directions include:

- fee analytics dashboards
- claim tools
- creator OS
- AI fee operators
- holder rewards
- buyback / burn apps
- wallet / auth tools
- launch studios
- token visualization apps
- RWA or treasury tools

LaunchProof differentiates by focusing on launch-time integrity:

> Others analyze fees after launch. LaunchProof proves feeShare intent before launch and makes post-launch fee flow publicly verifiable.

The certificate is the key. Without the certificate, LaunchProof risks collapsing into another dashboard.

## 12. Why Not FeeSwap

FeeSwap concept:

> A marketplace where creators sell or auction future Bags fee streams upfront.

Why it is attractive:

- bigger idea
- stronger novelty
- strong marketplace and TVL narrative
- lower direct collision risk
- memorable one-line pitch

Why it is not the main project:

- high securities-law risk
- resembles future revenue interest / investment contract
- requires fee stream enforcement
- may require admin authority or escrow
- difficult to trustlessly distribute future fees
- needs marketplace, auction, pricing, and secondary-sale logic
- cold start on both creator supply and buyer demand
- difficult to ship credible MVP in 4 weeks
- could be rejected by judges for compliance risk

Final judgment:

> FeeSwap is the bigger idea. LaunchProof is the better competition project.

FeeSwap should remain a research note, not the hackathon build.

## 13. Risk Register

### 13.1 Bags May Build Similar Checks

Risk:

Bags can add BPS checks and wallet resolution directly to the launch form.

Mitigation:

LaunchProof should not rely on simple checks as its moat. The moat is the voluntary public certificate and directory.

### 13.2 Certificate Could Feel Like Ceremony

Risk:

Judges may think certificate is just a signed JSON.

Mitigation:

The demo must show independent verification:

- hash recomputation
- Solana memo lookup
- certificate status changing based on verification result

### 13.3 Too Small

Risk:

LaunchProof only does one narrow thing.

Mitigation:

Position narrowness as standardization:

> Every Bags token deserves a LaunchProof.

The product should be simple enough to become an ecosystem habit.

### 13.4 Dashboard Collision

Risk:

FeeProof Page overlaps with dashboards.

Mitigation:

Keep the page certificate-first. Lifetime fees and claim events are supporting evidence, not the main product.

### 13.5 Growth Loop Is Weak

Risk:

Launchers use it once and never return.

Mitigation:

LaunchProof Directory creates social proof and a reason for other launchers to adopt the standard.

## 14. Final Scoring

Estimated scores:

- Bags-native: 9/10
- Real demand: 7.5/10
- Innovation: 8/10
- Collision control: 7.5/10
- MVP feasibility: 8/10
- Demo impact: 8/10
- Legal safety: 8.5/10
- Long-term independence: 7/10
- Overall: 8.5/10

Expected outcome if executed well:

- Top 100: likely
- Top 50: realistic
- Top 20: possible with excellent demo and real Bags examples
- Top 10: stretch goal

## 15. Demo Script

### 0:00-0:20 Hook

Show two token examples:

- left: unclear fee routing
- right: LaunchProof page with clear recipients, certificate, and fee data

Narration:

> Most token pages show fees after the fact. LaunchProof proves the feeShare intent before launch and keeps it verifiable after trading.

### 0:20-0:55 Auto-Config

Input recipients:

- @alice: 70%
- @bob: 30%

LaunchProof resolves identities and prepares feeShare.

### 0:55-1:20 Preflight

Show checks:

- BPS total valid
- recipients valid
- feeMode compatible
- launch intent ready

Briefly show an invalid BPS example and one-click fix.

### 1:20-1:55 Certificate

Generate certificate hash.

Wallet signs and sends Solana memo transaction.

Show the memo link and the certificate hash.

### 1:55-2:20 Verification

Open verification view:

- recompute local hash
- read on-chain memo hash
- compare result
- show verified certificate status

This is the key demo moment.

### 2:20-2:45 Bags Launch Intent

Generate Bags launch intent and jump to Bags launch page with feeShare prefilled.

### 2:45-3:10 FeeProof Page + Directory

Show the public FeeProof page and LaunchProof Directory.

Close:

> Bags lets creators earn from trading fees. LaunchProof makes every fee route launch-ready, public, and verifiable.

## 16. Build Priorities

P0:

1. Solana memo certificate generation
2. Certificate verification
3. FeeShare preflight
4. Bags launch intent generation
5. FeeProof page

P1:

1. Directory
2. share card
3. one-click BPS fix
4. real demo examples

P2:

1. polished visual treatment
2. embed widget
3. more platform support

## 17. Final North Star

LaunchProof should make this sentence feel inevitable:

> Every serious Bags token should have a LaunchProof.

---

## 18. Narrative Optimization (PM Layer)

> This section contains the finalized pitch, demo narration, and copywriting guardrails.
> Do not modify without consulting the product narrative.

### 18.1 One-Line English Pitch

> LaunchProof puts a signed, on-chain certificate on every Bags token's fee split — before launch, so anyone can verify it after trading begins.

Design note: Lead with the action (puts), anchor on the before/after contrast. Avoid abstract terms like "integrity layer" in spoken contexts.

### 18.2 One-Line Chinese Pitch

> LaunchProof 在 Bags 代币发行前，把分账配置写进 Solana 链上证书；发行后，任何人都能当场验证它没有被篡改。

关键词锚点：发行前 / 链上证书 / 验证。三个词对应时间线、技术、价值。

### 18.3 10-Second Verbal Explanation

Use this opening. Do not use "integrity layer" with a non-technical audience.

> "Bags lets launchers route trading fees to creators. But right now, nobody can tell if the fee split was set up honestly — or changed after launch.
> LaunchProof solves this: before you launch, it generates a certificate and records its hash in a Solana memo transaction.
> After launch, anyone can open the FeeProof page and verify the split on-chain — in one click."

Structure: existing problem → what we built → what users get. Target under 10 seconds at normal speaking pace.

### 18.4 3-Minute Demo Script (Narrative Version)

#### Act 1 — Setup (0:00–0:30)

Screen: A tweet from a creator saying "I'm backing this token — they're routing fees to me."

Narration:
> "This is a common Bags launch claim. But how would anyone know the fee split was actually configured correctly — before trading started?"

Purpose: Ground the problem in a real scenario, not a product abstraction.

#### Act 2 — Preflight + Certificate (0:30–1:30)

Screen: LaunchProof UI. Launcher adds two recipient addresses and enters BPS split.

> "The launcher opens LaunchProof, adds two fee recipients, and enters the BPS split."

Screen: Preflight runs. All checks pass in green.

> "LaunchProof runs preflight: BPS total valid, wallets resolved, no conflicts."

Screen: Certificate JSON appears. SHA-256 hash is displayed.

> "A certificate is generated — hashed and ready to sign."

Screen: Wallet prompt appears. Launcher signs. Solana memo tx confirms. Explorer link appears.

> "The launcher signs. The hash is now recorded on-chain — permanently."

#### Act 3 — Verification (1:30–2:20)

Screen: Independent Certificate Verification page opens via URL.

> "Now, anyone — a trader, a creator, a skeptic — can open this URL."

Screen: System recomputes hash, fetches on-chain memo tx, compares both values. Status updates to "Certificate Matches Chain Record."

> "LaunchProof re-hashes the certificate, fetches the on-chain memo, and compares. They match. This config was set before launch. It hasn't changed."

**This is the single most important moment in the demo. Do not cut it.**

#### Act 4 — FeeProof Page + Close (2:20–3:00)

Screen: FeeProof page. Shows recipients, BPS split, certificate status, live Bags fee data.

> "Every LaunchProofed token gets a public FeeProof page. Shareable, readable, permanently linked to the on-chain record."

Closing line, spoken directly to judges:

> "LaunchProof doesn't change how Bags works. It just makes launch-time fee intent verifiable — for the first time."

### 18.5 Forbidden Words and Safe Replacements

The following words must not appear in any UI copy, demo narration, submission text, or marketing material.

| Forbidden | Reason | Use Instead |
|---|---|---|
| Verified / Officially Verified | Implies third-party certification | "Certificate Matches Chain Record" |
| Guaranteed | Implies fee execution is enforced | "Recorded at launch time" |
| Locked | Implies config cannot be changed post-launch | "Fee config at time of certificate" |
| Endorsed by | Implies creator approval of the token | "Listed as fee recipient" |
| Certified Creator | Implies identity verification | "Configured as recipient" |
| Revenue / Yield / Returns / Earnings | Touches securities law | Remove entirely from UI |
| Audited | Implies professional audit | Remove entirely |
| Trustless | Inaccurate — cert cannot enforce Bags config | Remove entirely |
| Disputed | Implies a dispute resolution system exists | Remove entirely |
| Official Bags Partner / Powered by Bags | Requires explicit Bags authorization | Remove unless authorized |

#### Copywriting Principles

- Do not promise that fees will be paid.
- Do not imply that LaunchProof controls, enforces, or audits Bags behavior.
- Do not imply that a listed recipient has endorsed, approved, or is affiliated with the token project.
- Do not use financial language that could imply investment opportunity or expected returns.
- Certificate status language must reflect only hash comparison results, not legal or financial standing.

Acceptable status labels:
- `Certificate Matches Chain Record`
- `Certificate Hash Mismatch`
- `Certificate Not Found`
- `Awaiting Launch`
- `Preflight Passed`
- `Preflight Failed — [specific reason]`

---

## 19. External Audit: Final Direction Review

> Auditor: deepseek  
> Date: 2026-05-04  
> Roles: Opposing investor / Hackathon judge / Bags.fm ecosystem strategy advisor / Solana engineering auditor / Web3 compliance risk advisor  
> Remit: Final direction audit of LaunchProof vs FeeSwap. No comfort, no false balance.

### 19.1 Is LaunchProof Worth All-In?

**As a hackathon mainline: Yes. No better alternative exists within the time window.**

The sole reason: you can finish it. Within 4 weeks, LaunchProof's closed loop (config → cert → verify → proof page) is fully demoable. FeeSwap cannot be shipped. Launch Studio scope cannot be contained. AI Operator lacks data.

**As a long-term direction: No.** This is a hackathon project, not a startup thesis. Post-competition pivot is required, but that is a later problem.

**Verdict: All-in LaunchProof for the hackathon, but treat it as a "competition project", not a "company project".**

### 19.2 Should P0 Scope Be Further Cut?

**Yes. Cut 3 items:**

| Cut | Reason |
|---|---|
| **Directory (§7.7)** | A zero-traffic listing page adds nothing to the demo — it only exposes that there are no users. Demote to P2, showing a "Coming Soon" screenshot or mock image. |
| **IPFS upload** | Server-side storage of certificate JSON is sufficient. IPFS adds pinning maintenance + client dependency, increases demo failure rate, and judges will not award extra points for IPFS-hosted JSON. |
| **Over-encapsulation of Bags launch intent** | Do not build a token draft form (name/ticker/image/description) inside LaunchProof. That is Bags launch page territory. LaunchProof does only: accept recipients + BPS → generate deep link URL redirecting to Bags. |

**Reinvest saved time entirely into polishing the verification demo.**

### 19.3 Top 3 Failure Risks

**Risk 1: Solana memo tx signing fails during live demo**

Wallet not installed, user rejects signature, network congestion, RPC timeout — any of these happening during demo renders the "core technical highlight" inert. **Severity: Fatal.**

**Risk 2: Judges see through the certificate's substance**

The memo tx merely signs a hash. It does not enforce anything on Bags. If a judge asks: "What if Bags received a different config?", there is no technical answer. Positioning collapses instantly from "integrity layer" to "signed JSON". **Severity: High.**

**Risk 3: A Launch Studio project supersets you**

If a competitor submits an "all-in-one launch studio" that includes feeShare preflight + launch → dashboard as a complete flow, LaunchProof will be positioned by judges as "a stripped-down studio". **Severity: Medium-high (uncontrollable).**

### 19.4 FeeSwap: Kill or Keep?

**Hackathon: Kill completely.** Not because the idea is bad — FeeSwap is the better idea. The reason: you cannot, in 4 weeks:

- Resolve securities-law compliance narrative (institutional judges will deduct points directly)
- Implement fee stream enforcement mechanism
- Solve buyer-seller cold start

Submitting a half-finished FeeSwap demo with legal exposure = immediate elimination.

**Long-term: Keep as a research note.** If regulatory clarity emerges, or if resources exist for compliance architecture, FeeSwap is worth reopening. In the current phase, it is a one-page idea document, not a product.

**One sentence: FeeSwap is the right direction, wrong time window. LaunchProof is the wrong direction, right time window.**

### 19.5 The Single Differentiation That Must Not Be Lost

**Solana memo tx certificate + independent verification flow.**

This is the only component Bags cannot replicate in two sprints.

Lose this, and LaunchProof becomes:
- A Bags API UI wrapper
- A BPS form validator
- A fee data display page

Bags is natively better at all three. The memo tx is the sole structural differentiator. Validation is not the differentiator. Preflight is not the differentiator. The FeeProof page is not the differentiator.

**The product's entire reason for existing = on-chain certificate + on-chain verification. All other features support this, none are independent selling points.**

**If forced to choose between memo tx and all other features: drop everything else, keep memo tx.**

---

### Final Verdict

**Build LaunchProof for the hackathon. Cut Directory, IPFS upload, and excessive form encapsulation. Bet everything on the memo tx verification demo. Pivot after the competition.**

---

## 20. Certificate Module — Non-Technical Explainer

> This section is written for non-technical judges, designers, and copywriters.
> It provides approved language for UI copy, demo narration, and Q&A responses.

### 20.1 What Is a LaunchProof Certificate — One Sentence

> A LaunchProof Certificate is a snapshot of the fee split configuration, taken at launch time and signed by the launcher's wallet — so the original intent is on record, regardless of what happens later.

**Chinese version (for judge Q&A):**
> LaunchProof 证书是发币时分账配置的快照，由发起人钱包签名——无论之后发生什么，发币时的配置意图都有据可查。

### 20.2 Why a Solana Memo Transaction — One Sentence

> Instead of storing the certificate in our database — which we could edit or delete — we record its fingerprint in a Solana transaction, so anyone can verify it without trusting us.

**Chinese version:**
> 我们没有把证书存在自己的数据库里——那样我们可以随时修改——而是把它的指纹写进 Solana 交易，任何人无需信任我们就能独立验证。

Design note: The phrase "without trusting us" is the key value anchor for non-technical judges. Use it in spoken Q&A.

### 20.3 Certificate Status UI Copy

**Status: Match confirmed**
```
Certificate Matches Chain Record
Fee split config recorded on-chain at launch time.
View Solana transaction →
```
Sub-copy (small text, required):
```
This confirms the certificate has not been altered since it was signed.
It does not guarantee fee payments have been made.
```

**Status: Mismatch**
```
Certificate Hash Mismatch
The certificate data does not match the on-chain record.
This may indicate the certificate file was modified after signing.
```
Sub-copy:
```
Contact the token team for clarification.
LaunchProof does not arbitrate disputes.
```

**Status: Signed, transaction pending**
```
Confirming on-chain…
Solana memo transaction submitted. Usually confirms in under 30 seconds.
```

**Status: Certificate generated, not yet signed**
```
Awaiting Signature
Certificate generated. Launcher has not signed the on-chain memo yet.
```

**Status: No certificate**
```
No Certificate Found
This token has not completed LaunchProof preflight and signing.
```
Optional sub-copy (for Directory context):
```
Tokens without a LaunchProof certificate have no on-chain record of their fee split at launch time.
```

### 20.4 Risk Disclaimer Copy

Use on FeeProof page footer and Certificate page. Required. Small text, but must be present.

**Full version:**
```
LaunchProof records the launcher's stated fee split intent at the time of signing.
It does not enforce, guarantee, or audit fee payments made through Bags.
Recipient addresses are self-reported by the launcher and have not been independently verified.
This page is informational only and does not constitute financial advice or an endorsement of any token.
```

**Compact version (for share cards and image footers):**
```
Certificate reflects launcher's stated intent at signing time only.
Fee execution is subject to Bags protocol behavior.
```

### 20.5 Demo Script — "This Is Not a Database Checkmark"

Use this in Act 3 of the demo. Each line maps to a screen action.

---

> "When you see a green checkmark on most platforms, it means someone at the company flipped a switch in their database. You're trusting them.
>
> Here's what LaunchProof does instead."

**Action 1:** Paste the certificate JSON (or token address) into the verification field.
> "We take the certificate file — the same one the launcher signed — and recompute its SHA-256 hash locally, right here in the browser."

**Action 2:** System fetches the Solana memo tx. The recorded hash appears on the right side of the screen.
> "Then we fetch the memo recorded in the Solana transaction — a transaction that was written at launch time and cannot be edited by us or anyone else."

**Action 3:** Both hashes appear side by side. Status updates to "Certificate Matches Chain Record."
> "They match. Which means: the certificate you're looking at is the exact same document the launcher signed on launch day. We haven't touched it. We can't touch it."

**Closing line:**
> "That's the difference. This isn't a green checkmark in our database. This is a comparison you can run yourself, against a record that exists on a public blockchain."

---

Design note: This sequence must be shown in the demo, not described. The visual of two hashes matching is the moment judges remember. Do not cut it in favor of more feature coverage.

---

## 21. Preflight Page — UX Copy

> This section defines all copy for the Preflight page.
> Goal: feel like a launch co-pilot, not a form validator.
> Do not use "Error", "Invalid", or "Failed" as standalone labels.

### 21.1 Page Title and Subtitle

**Primary heading:**
```
Ready to launch?
Let's make sure your fee split is right before you go live.
```

**Explanatory sub-text (top of page):**
```
LaunchProof checks your fee configuration before you reach Bags.
Catching a misconfigured split now is easier than fixing it after trading starts.
```

**Chinese version (if bilingual layout is needed):**
```
发币前，先把分账配置确认清楚。
现在发现问题，比交易开始后再修改容易得多。
```

### 21.2 Check Item Labels

Display each item sequentially with a 300–500ms stagger. Do not show all items at once.

**While running:**

| Check item label | Running sub-text |
|---|---|
| Calculating fee split | Adding up your BPS allocations… |
| Resolving recipients | Looking up wallet addresses for your recipients… |
| Checking for duplicates | Making sure each recipient appears only once… |
| Validating wallet addresses | Confirming each address is a valid Solana wallet… |
| Checking platform support | Verifying the platform is supported by Bags feeShare… |
| Checking fee mode | Making sure feeMode and feeShare won't conflict… |
| Generating launch intent | Preparing your Bags launch link… |

**After passing (line turns green):**

| Check item | Passed label |
|---|---|
| BPS total | Fee split adds up to 100% |
| Recipients | All recipients resolved |
| Duplicates | No duplicate recipients |
| Wallet addresses | All wallet addresses valid |
| Platform | Platform supported by Bags feeShare |
| Fee mode | feeMode is compatible with feeShare |
| Launch intent | Launch intent ready |

### 21.3 Error State Copy

Each error includes: what happened + why + what to do next. Use warning yellow, not error red — every item is fixable.

**BPS total exceeds or misses 100%:**
```
Your fee split doesn't add up to 100%.
Current total: [X] BPS. Adjust allocations so they sum to exactly 10000 BPS.
→ Fix split
```

**BPS contains empty or zero value:**
```
One or more recipients has a missing or zero fee share.
Every recipient needs a BPS value greater than 0.
→ Review recipients
```

**Duplicate recipient:**
```
The same recipient appears more than once.
Remove the duplicate or merge their allocations into one entry.
→ Show duplicates
```

**Invalid wallet address:**
```
This doesn't look like a valid Solana wallet address.
Check for typos — Solana addresses are 32–44 characters, Base58 encoded.
→ Edit address
```

**Unsupported platform:**
```
This platform isn't supported by Bags feeShare yet.
Use a Twitter/X handle or a direct Solana wallet address instead.
→ Change recipient type
```

**feeMode conflict:**
```
Your feeMode setting may conflict with feeShare.
LaunchProof detected a potential conflict that could prevent fees from routing correctly.
→ Review fee mode
```

**Launch intent generation failed:**
```
Couldn't generate the Bags launch link.
This is usually caused by an unresolved recipient or an invalid config value.
→ Review configuration
```

### 21.4 One-Click Fix Button Copy

Button labels describe the outcome, not the action.

| Scenario | Button label |
|---|---|
| BPS total over 100% | Redistribute to 100% |
| BPS value is zero | Set minimum share |
| Duplicate recipients | Merge duplicate entries |
| Invalid wallet format | Re-enter address |
| feeMode conflict | Switch to compatible fee mode |

**Immediate feedback after fix:**
```
Fixed. Re-running checks…
```

### 21.5 Success State — Launch Intent Ready

Shown after all checks pass. The "Generate Certificate" button appears only at this point.

```
Your fee split is ready.

LaunchProof has checked your configuration and found no issues.
A certificate will be generated when you sign the on-chain memo.

[Generate Certificate & Sign]
```

**Button sub-text:**
```
Signing records a hash of your fee config in a Solana memo transaction.
This step is optional but creates a verifiable on-chain record before you launch.
```

**After signing — transition state before redirect:**
```
Certificate signed. Taking you to Bags…

Your fee configuration has been recorded on-chain.
Bags will open with your feeShare details pre-filled.

[Open Bags Launch Page →]
```

### 21.6 Safety Disclaimers — Preflight Page

**Full disclaimer (page footer):**
```
LaunchProof checks for common configuration issues, but does not guarantee
that Bags will execute the fee split exactly as configured.
Always review your settings on the Bags launch page before confirming.
```

**Short version (tooltip / info icon hover):**
```
Preflight catches configuration errors. It does not control or enforce fee payments.
```

**Recipient identity notice (next to recipient list):**
```
Recipient addresses are entered by the launcher.
LaunchProof resolves wallet addresses where possible, but does not verify
that recipients have consented to or are affiliated with this token.
```

### 21.7 Design Implementation Notes

- Check items must appear sequentially with a 300–500ms stagger per item, creating a co-pilot feel rather than instant bulk validation.
- Use warning yellow (not error red) for all fixable issues. Red is reserved for blocking errors that prevent proceeding entirely.
- The "Generate Certificate & Sign" button must not appear until all checks have passed. Do not pre-render it in a disabled state.
- Each error state should show the fix button inline, adjacent to the failing check item — not in a separate error summary panel.

---

## 22. FeeProof Page — Information Architecture

> Page goal: Any user, in 10 seconds, understands: (1) how this token's feeShare is configured, (2) who gets what BPS, (3) whether the certificate is verifiable, (4) that data comes from Bags API, (5) recent fee activity.
> Design ethos: The certificate is the hero. Fee data is supporting evidence. This is a proof page, not a dashboard.

### 22.1 Page Structure (Top to Bottom)

| # | Block | Purpose | Visual weight |
|---|---|---|---|
| 1 | **Identity Header** | Token logo, name, ticker, certificate status pill | High |
| 2 | **Certificate Hero** | The single most prominent block — declares whether the on-chain record matches | **Highest** |
| 3 | **Fee Split Visualization** | Recipients + BPS as a horizontal bar + list | High |
| 4 | **On-Chain Proof Block** | Solana memo tx signature, certificate hash, verify button | High |
| 5 | **Bags Live Data** | Lifetime fees + data source + last updated (clearly secondary) | **Low** |
| 6 | **Latest Claim Events** | Recent claim transactions, table format | Low |
| 7 | **Footer Disclaimer** | Risk and scope language | Required, small |

Rationale: The current MVP places "Lifetime fees" as a top-row stat card, which makes the page read as a dashboard. Demote it. The certificate must occupy the visual position normally given to "primary metric" on dashboards.

### 22.2 Block-by-Block Copy

**Block 1 — Identity Header**
- Title: `{Token name} ({TICKER})`
- Subtitle: `LaunchProofed on {launch date}`
- Right-aligned: status pill (see Section 20.3 for status labels)
- No subtitle paragraph. Keep it tight.

**Block 2 — Certificate Hero**

When matched:
```
This token's fee split is recorded on-chain.

The configuration shown below was signed by the launcher's wallet
and recorded in a Solana memo transaction at launch time.
LaunchProof has verified the on-chain record matches.

[View certificate →]   [View Solana transaction →]
```

When mismatch:
```
The certificate does not match the on-chain record.

The data shown here may have been modified after the original
certificate was signed. Treat this page with caution.

[View certificate →]   [View Solana transaction →]
```

When awaiting launch:
```
Certificate signed. Awaiting token launch on Bags.

Once the launcher completes the Bags launch, this page will
display live fee data alongside the on-chain certificate.

[View certificate →]
```

**Block 3 — Fee Split Visualization**
- Section heading: `Fee split at launch time`
- Sub-line: `Configured by the launcher, recorded in the certificate.`
- A single horizontal stacked bar (color per recipient), BPS percentages on hover or beneath.
- Below the bar: list of recipients with `{handle or address} — {percentage}%`.
- Inline notice: `Recipients are listed by the launcher. LaunchProof does not verify recipient consent or affiliation.`

**Block 4 — On-Chain Proof Block**
- Section heading: `On-chain proof`
- Two columns:
  - Left: `Certificate hash` + monospace SHA-256 + copy button
  - Right: `Solana memo transaction` + truncated signature + Explorer link
- Bottom action: `[Re-verify on-chain]` button (re-runs the comparison live)
- Sub-text: `Verification compares the certificate hash with the value recorded in the Solana memo transaction. Anyone can run this check.`

**Block 5 — Bags Live Data** (visually de-emphasized)
- Section heading: `Live fee activity` (smaller heading than blocks above)
- Three inline values, single row, gray background:
  - `Lifetime fees: {amount}` or `Awaiting first trade`
  - `Data source: Bags API`
  - `Last updated: {time}` or `Pending`
- Inline notice: `Fee execution is determined by the Bags protocol. LaunchProof does not control or guarantee fee payments.`

**Block 6 — Latest Claim Events**
- Section heading: `Recent claim events`
- Table: time, recipient, amount, source
- Empty state copy below.

**Block 7 — Footer Disclaimer**
- Use full-version disclaimer from Section 20.4.

### 22.3 State Variants

**Loading state** (data fetch in progress)
- Identity header renders normally.
- Certificate Hero shows: `Loading on-chain record…` with a subtle skeleton bar.
- Fee Split renders from local certificate immediately (no wait needed).
- Bags Live Data shows skeleton values: `——`.

**No claim events yet (post-launch, pre-trade)**
```
No claim events yet.
Claim activity will appear here once recipients claim fees through Bags.
```

**Awaiting launch (no Bags data exists)**
- Block 5 collapses into a single line: `Bags fee data will appear here after launch.`
- Block 6 hides entirely.

**Bags API unreachable**
```
Couldn't reach Bags API.
Showing the launch-time certificate only. Live fee data will return when the API is reachable.
[Retry]
```

**Certificate not found (URL points to nonexistent proof id)**
```
This page does not exist.
The token may not have completed LaunchProof, or the link is incorrect.
```

### 22.4 Why This Doesn't Look Like a Dashboard

Hard rules. Designers and frontend must follow:

1. **No big number stat tiles at the top.** Dashboards lead with KPIs. We lead with the certificate.
2. **No charts.** No line charts, no pie charts, no time-series. The fee split bar is a static visualization, not a chart.
3. **No tabs.** Everything is on one scroll. Tabs imply analytics depth.
4. **No date range picker, no filter controls.** Proof pages are stateless.
5. **No live counters or animations on numbers.** Static text only.
6. **No "Refresh" prominence.** Re-verify is a discrete action on the certificate block, not a global refresh button.
7. **Single-column layout on desktop, max width ~720–800px.** Wide multi-column dashboards are forbidden.
8. **Monospace fonts only for hashes and addresses.** Not for amounts or counts.

### 22.5 Visual Hierarchy — What to Amplify, What to Suppress

**Amplify (largest type, highest contrast, top of fold):**
- Token name + certificate status pill
- Certificate Hero copy ("This token's fee split is recorded on-chain")
- Fee split bar (visually striking, but minimal)
- Certificate hash + Solana tx link

**Suppress (small type, neutral color, lower in scroll):**
- Lifetime fees number
- Data source label
- Last updated timestamp
- Claim events table

**Forbidden anywhere on the page:**
- Words from Section 18.5 forbidden list
- Estimates, projections, percentages of anything other than BPS share
- Any phrase implying yield, return, or guarantee

---

## 23. Directory — Product Expression

> Purpose: List every token that has a LaunchProof certificate, to create social proof for the standard. Not a leaderboard. Not a discovery feed. Not a ranking surface.

### 23.1 Page Title

```
LaunchProofed tokens
```

Rejected alternatives: "Top tokens", "Trending", "All tokens", "Leaderboard". Anything that implies ranking is forbidden.

### 23.2 Subtitle

```
Tokens that recorded their fee split on-chain before launching on Bags.
Listed in order of most recent certificate.
```

This sentence does three things at once: defines the listing criterion, makes the on-chain action visible, and explicitly states the sort order is chronological — not performance-based.

### 23.3 Empty State Copy

```
No LaunchProofed tokens yet.
The first launcher to sign a certificate will appear here.

[Open Preflight →]
```

The CTA points to Preflight, not a marketing page. The empty state itself is the recruitment surface.

### 23.4 Token Card Information Structure

Each card shows only the following — nothing else:

| Field | Source | Visual treatment |
|-------|--------|------------------|
| Token name + ticker | Certificate | Primary (bold) |
| Certificate status pill | FeeProof page | Inline next to name |
| Certificate timestamp ("LaunchProofed 3h ago") | Certificate | Secondary, gray |
| Recipient count ("3 fee recipients") | Certificate | Secondary, gray |
| Card-level link to FeeProof page | — | Whole card is clickable |

**Not on the card:**
- No price, no market cap, no volume, no holder count
- No lifetime fees, no claim totals
- No "winner" / "trending" / "popular" badges
- No social metrics

### 23.5 Why a Launcher Wants to Appear Here

Use this messaging in the launcher-facing surfaces (Preflight success, Certificate page, share card):

> When you sign a LaunchProof certificate, your token is automatically listed in the public directory. Anyone visiting Bags can see that your fee split was recorded on-chain before launch — and verify it themselves.

The framing is **visibility of a credibility signal**, not "promotion of your token". Do not use the word "promote", "feature", "boost", or "spotlight".

### 23.6 Anti-Leaderboard Copy Rules

These rules are non-negotiable. They apply to the Directory page, share cards, and any external mentions of the Directory.

1. **No ranking words.** Forbidden: top, best, leading, most, fastest-growing, highest, winning, hot, trending.
2. **No comparison framing.** Do not say "X tokens listed", "more LaunchProofed than ever", or "join the top launchers".
3. **No metric tiles at top of page.** No total count card, no lifetime stats, no "tokens this week" counter.
4. **No filters that imply hierarchy.** Allowed: chronological order only. Forbidden: "by fees collected", "by claim activity", "by recipient count".
5. **No sponsored / pinned / featured slots.** Order is purely by certificate timestamp.
6. **No badges beyond certificate status.** The only pill on a card is the certificate status pill from Section 20.3.

### 23.7 Default Sort and Behavior

- Default sort: certificate timestamp descending (newest first).
- A new certificate creates a new directory entry automatically — no separate listing flow, no submission, no review.
- Pagination: simple "Load more" or page numbers. No infinite scroll (avoids feed-like dynamics).

### 23.8 Growth Loop Audit and Final Priority

> Conducted as opposing investor / hackathon judge. Conclusion supersedes §7.7 and §16 (Build Priorities).

**Verdict: The Directory does not function as a real growth loop. Demote from P1 to P2. Replace with stronger lightweight mechanisms.**

#### Findings

1. **The Directory is a passive collection surface, not an acquisition channel.** A user only visits the Directory after they already know LaunchProof exists. It does not generate awareness; it only confirms it.

2. **Social proof flows through the FeeProof page URL, not through the Directory.** When a launcher wants to prove their fee split is legitimate, they paste a `/proof/{id}` link on Twitter. They do not point people to a list.

3. **The Directory consumes engineering time without producing demo value.** Pagination, sorting, empty states, search — all surface area that adds zero points with judges, and exposes the lack of real users when demonstrated.

4. **Legal risk is contained as long as §23.6 rules hold**, but every additional feature on the Directory increases the risk surface (sort by fees → leaderboard, total counts → marketing claim, badges → endorsement implication).

#### Final Priority Adjustment

| Item | Old priority | New priority | Reason |
|------|-------------|--------------|--------|
| Directory list page | P0 (§7.7) | **P2 — minimal static implementation** | Keep route for completeness, no investment beyond §23 IA |
| OG share card for FeeProof page | P1 (§8) | **P1 — top of P1 list** | This is the actual growth loop |
| Embeddable LaunchProofed badge (HTML/markdown snippet) | not listed | **P1** | Backlinks at zero marginal cost |
| Verification deep-link (`/verify?sig={tx}`) | not listed | **P1** | Turns verification into a shareable URL |

#### What the Demo Should Show Instead of the Directory

The current demo script (§15, §18.4) allocates time to "FeeProof Page + Directory" at the end. Replace with:

> Show the FeeProof URL pasted into a tweet. The OG card unfurls automatically with token name, fee split, and certificate status. Narration: "Every LaunchProof certificate becomes a shareable card. This is how the standard spreads — not through a directory we control, but through every launcher's own audience."

This is more memorable to judges and more honest about how growth would actually happen.

#### What to Keep on the Directory Page

Strict minimum:
- Page title and subtitle (§23.1, §23.2)
- A simple list (no cards, no grid, no images) of certificates in chronological order
- Status pill + recipient count + relative timestamp per row
- Empty state pointing to Preflight (§23.3)
- Footer disclaimer (anti-ranking language)

Do not build:
- Pagination beyond a hard limit (cap at 50 entries, no "load more")
- Search, filter, or sort controls
- Token logos or images
- Any aggregate metric ("X tokens listed", "Y this week")

---

## 24. Home Page — Information Architecture and Copy

> Goal: A judge or first-time visitor understands what LaunchProof is, why Bags needs it, how it works, and how to start the demo — within 10 seconds of landing.
> Tone: Professional, restrained, credible. Not a financial product. Not a dashboard.

### 24.1 Page Structure

| # | Section | Purpose |
|---|---------|---------|
| 1 | Hero | One-line proof of value + primary CTA |
| 2 | Problem | The launch-moment trust gap |
| 3 | How it works | Three-step explanation |
| 4 | Certificate explainer | What you're actually getting |
| 5 | FeeProof page preview | Link to a real sample |
| 6 | Directory note | Anti-leaderboard framing |
| 7 | Closing CTA | Re-anchor on Preflight |
| 8 | Footer disclaimer | Required legal language |

### 24.2 Hero Copy

**Headline:**
```
Proof before launch. Trust after trade.
```

**Sub-headline:**
```
LaunchProof records every Bags token's fee split on Solana before launch —
so anyone can verify it after trading begins, without trusting us.
```

**Helper line (small):**
```
A launch-time integrity layer for Bags fee sharing. Not a dashboard.
```

**Buttons:**
- Primary: `Try Preflight →` → `/preflight`
- Secondary: `See a sample FeeProof page` → `/proof/demo-proof-1`

### 24.3 Problem Section

**Heading:** `The launch moment is fragile.`

**Body:**
```
On Bags, launchers can route trading fees to creators, collaborators,
or wallets. But before trading starts, no one outside the launcher
can confirm what was actually configured.

Wallets get mistyped. BPS splits change between draft and launch.
Post-launch fee data alone cannot prove launch-time intent.
```

**Three sub-points:**
- Recipients entered by hand can be wrong.
- Splits can be valid in form but wrong in intent.
- Once trading starts, the original config is invisible.

### 24.4 How It Works (Three Steps)

**Heading:** `How LaunchProof works`

| Step | Title | Body |
|------|-------|------|
| 1 | **Preflight** | Add fee recipients and BPS. LaunchProof checks the configuration like a co-pilot — not a form validator. |
| 2 | **Sign on-chain** | The validated config is hashed into a certificate. The launcher signs it via a Solana memo transaction. |
| 3 | **Verify, anytime** | Anyone can recompute the hash, fetch the on-chain memo, and confirm the certificate has not changed. |

### 24.5 Certificate Explainer

**Heading:** `What you're actually getting`

**Body:**
```
A LaunchProof Certificate is a snapshot of the fee split at launch time,
signed by the launcher's wallet, with its hash recorded in a Solana memo
transaction.

It is not a database checkmark. It is a comparison anyone can run themselves,
against a record that exists on a public blockchain.
```

**Three small cards in a row:**
- **Local hash** — Computed from the certificate JSON in your browser.
- **On-chain memo** — A Solana transaction recorded at launch time.
- **Match** — Same hash means the configuration has not been altered.

### 24.6 FeeProof Page Preview

**Heading:** `Every certificate gets a public proof page`

**Body:**
```
The FeeProof page shows the launch-time fee split, the certificate
hash, the Solana memo transaction, and live Bags fee data — all on
one page, readable in 10 seconds.
```

**CTA:** `See a sample FeeProof page →` → `/proof/demo-proof-1`

### 24.7 Directory Section

**Heading:** `A public list, not a leaderboard`

**Body:**
```
Every signed certificate appears in the LaunchProof Directory in
chronological order. No ranking, no fees-collected sort, no featured
slots. Just a list of tokens that recorded their fee split on-chain
before launching.
```

**CTA:** `Open Directory →` → `/directory`

### 24.8 Closing CTA Block

**Heading:** `Ready to LaunchProof your token?`

**Sub-line:** `Run a preflight check. Sign one Solana memo. Get a public FeeProof page.`

**Buttons:**
- Primary: `Start Preflight →`
- Secondary: `Read the docs` (placeholder link permitted; remove if docs route does not exist)

### 24.9 Footer Disclaimer

```
LaunchProof records the launcher's stated fee split intent at the time of
signing. It does not enforce, guarantee, or audit fee payments made through
Bags. Recipient identities are self-reported by the launcher. LaunchProof
does not verify ownership, endorse tokens, or provide financial advice.

LaunchProof is not affiliated with Bags. Bags is a separate platform.
```

### 24.10 Visual and Copy Rules

- No price, market cap, volume, or holder numbers anywhere on the page.
- No "trending tokens" or "featured" surfaces.
- No claims about returns, yield, earnings, APY.
- No animated counters, chart previews, or live tickers.
- Single-column or restrained two-column layout. Max content width ~960px.
- Forbidden words from §18.5 must not appear anywhere on the page.
- "Not affiliated with Bags" disclaimer is mandatory until Bags formally authorizes the integration.

