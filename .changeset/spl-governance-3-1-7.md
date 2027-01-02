---
"@solana-programs/spl-governance": minor
---

**Breaking:** update the client to version 3.1.7 of the program, which is the one
deployed at `GovER5Lthms3bLBqWub97yVrMmEogzX7xNjdXpPPCVZw`, and fix the accounts
of its instructions.

Fixes:

- Optional accounts which are not provided are now left out. The client used to
  send the program ID in their place, as Anchor programs expect, but this
  program reads its accounts by position. Creating a realm or changing its
  config failed without a council, and so did creating a proposal with a deposit
  in a realm without a voter-weight plugin. The parse functions now accept such
  instructions, but name the optional accounts in order, as they cannot know
  which ones are missing. See the README.
- `payer` is writable in all the instructions, and `proposalDepositAccount` is
  writable in `createProposal`. A payer other than the fee payer failed.
- The error codes 621 to 624 have the names and messages of the current program.

Changes in the program:

- Add `createTransactionBuffer`, `extendTransactionBuffer`,
  `closeTransactionBuffer`, `insertVersionedTransaction`,
  `insertVersionedTransactionFromBuffer`, `executeVersionedTransaction`, and
  `removeVersionedTransaction`, with their accounts and PDAs.
- Add the optional accounts for SPL Token 2022: `governingTokenMint` in
  `depositGoverningTokens` and `withdrawGoverningTokens`, and
  `councilTokenProgram` in `createRealm`.
- Add `findProgramMetadataPda`.
- **Breaking:** remove `addRequiredSignatory` and `removeRequiredSignatory`. The
  program uses their discriminators for the transaction buffers now.
