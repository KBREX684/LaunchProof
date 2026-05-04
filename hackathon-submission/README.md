# LaunchProof Hackathon Submission Package

This folder contains the cleaned, renamed assets for the Bags / DoraHacks
submission. It is organized around the materials judges are most likely to
request.

## 1. Live Demo Website

- Links and local fallback: `LaunchProof_Live_Demo_Links.md`
- Core app routes:
  - `/`
  - `/preflight`
  - `/certificate/[id]`
  - `/proof/[id]`
  - `/directory`

Primary demo domain: `https://aegis666.cloud`.

## 2. GitHub Repo

- Repository README copy: `LaunchProof_README.md`
- Technical submission: `LaunchProof_Technical_Submission.md`
- Source repository: `https://github.com/KBREX684/LaunchProof`

The root repository README covers project overview, core features, Bags-native
integration, Solana memo certificate flow, local run steps, environment
variables, architecture, and demo flow.

## 3. Demo Video

- Final short demo: `LaunchProof_Demo_Video_65s_Final.mp4`
- Matching subtitles: `LaunchProof_Demo_Subtitles_Final.srt`
- Voiceover text: `LaunchProof_Demo_Voiceover_Script.txt`
- Live demo flow: `LaunchProof_Demo_Flow.md`

The current video is a 65.8 second short demo focused on the proof loop:
Preflight -> certificate hash -> Solana memo -> verification -> FeeProof ->
Directory.

## 4. Hackathon Submission Copy

- Main copy file: `LaunchProof_Hackathon_Submission_Copy.md`

Includes:

- one-line short description;
- 30 second pitch;
- 3 minute demo script;
- long description;
- Why Bags-native;
- innovation summary;
- MVP completed;
- future roadmap;
- Twitter / X thread;
- demo narration.

## 5. Logo, Banner, Screenshots

- Logo: `LaunchProof_Logo.svg`
- Banner: `LaunchProof_Banner.svg`
- Demo screenshot: `LaunchProof_Demo_Screenshot.png`
- FeeProof screenshot: `LaunchProof_FeeProof_Screenshot.png`

## 6. Verifiable Certificate Example

- Folder: `LaunchProof_Verifiable_Certificate_Example/`

Includes:

- `certificate.json`;
- `certificate_hash_and_memo.txt`;
- `solana_memo_tx.txt`;
- `verification_page.txt`;
- `feeproof_page.txt`;
- `README.md`.

This example uses a real Solana devnet memo transaction recorded during demo
prep.

## 7. Technical Diagram

- Architecture diagram: `LaunchProof_Architecture_Diagram.svg`

Flow shown:

```text
Launcher -> LaunchProof Preflight -> Certificate Hash -> Solana Memo Tx
         -> Bags Launch Intent -> FeeProof Page -> Directory
```

## 8. Publishing and Risk Materials

- FAQ and risk statement: `LaunchProof_FAQ_and_Risk_Statement.md`
- Twitter / X thread: included in `LaunchProof_Hackathon_Submission_Copy.md`

## Security Notes

This package intentionally does not include `.env.local`, API keys, wallet
passwords, raw recording files, TTS generation chunks, or private preparation
notes.

LaunchProof is an MVP. It uses Solana Memo transactions for certificate hash
commitment, not a custom Solana program. It does not replace Bags launch and
does not promise yield, returns, or creator endorsement.
