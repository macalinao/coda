# @solana-programs/spl-governance

[![npm version](https://img.shields.io/npm/v/@solana-programs/spl-governance.svg)](https://www.npmjs.com/package/@solana-programs/spl-governance)

TypeScript client for the SPL Governance program, generated using Coda with full ESM support.

It matches version 3.1.7 of the program, which is deployed at `GovER5Lthms3bLBqWub97yVrMmEogzX7xNjdXpPPCVZw`. Other deployments of the program may run an older version, without versioned transactions and SPL Token 2022 support.

The IDL is the one of [governance-sdk](https://github.com/Mythic-Project/governance-sdk) (version 3.1.1, Apache License 2.0), with these changes:

- `RealmConfigArgs` is renamed to `RealmConfigParams`
- `GoverningTokenConfigArgs` is renamed to `GoverningTokenConfigParams`
- It is updated to the [source of version 3.1.7](https://github.com/Mythic-Project/spl-governance-v3.1.7/tree/8f193e06/governance/program) (Apache License 2.0):
  - The instructions and accounts of versioned transactions and transaction buffers are added.
  - `addRequiredSignatory` and `removeRequiredSignatory` are removed. The program reuses their discriminators for the transaction buffers.
  - The optional accounts for SPL Token 2022 are added: `governingTokenMint` when depositing and withdrawing tokens, and `councilTokenProgram` when creating a realm.
  - The errors are replaced, because some codes have a new meaning.
- `payer` is writable in all the instructions, and so is `proposalDepositAccount` in `createProposal`, because lamports are transferred from or to them.

## Installation

```bash
bun add @solana-programs/spl-governance
```

## Development

This client is generated from the SPL Governance IDL using Coda CLI:

```bash
# Generate the client from idls/spl_governance.json
bun run codegen

# Build the TypeScript
bun run build
```

### Configuration

The `coda.config.ts` file defines custom PDAs for the SPL Governance program, including:

- Realm identified by its name
- Token holding accounts for community and council tokens
- Governance accounts and proposals
- Vote records and signatory records
- Treasury accounts and transaction instructions
- Versioned transactions and their buffers

It also leaves out the optional accounts which you do not provide, because the program reads its accounts by position.

The parse functions (such as `parseCastVoteInstruction`) cannot know which optional accounts were left out. They name the ones that are present in order, so the names are wrong if an optional account in between is missing. For example, a `castVote` with only a max voter weight record has it as `voterWeightRecord`. The same can happen to the required accounts that come after optional ones in `createRealm` and `setRealmConfig`. Use the instruction data or the realm config to tell the accounts apart.

`createProgramGovernance`, `createMintGovernance`, and `createTokenGovernance` fail with `InstructionDeprecated` in version 3.1.7 of the program. Use `createGovernance` instead, and transfer the authority of the program, mint, or token account to the governance separately. `createGovernance` does not do that.

### SPL Token 2022

To deposit or withdraw SPL Token 2022 tokens, pass `tokenProgram` and `governingTokenMint`. If the mint has a transfer hook, add its extra accounts after the mint. The client cannot find them, because the hook decides which ones it needs:

```typescript
const deposit = getDepositGoverningTokensInstruction({
  // ...
  tokenProgram: TOKEN_2022_PROGRAM_ADDRESS,
  governingTokenMint,
});
const withHook = {
  ...deposit,
  accounts: [...deposit.accounts, ...extraAccountMetas],
};
```

### Versioned transactions

`transactionMessage` and the content of a transaction buffer are the bytes of a `ProposalTransactionMessage`. Use `getProposalTransactionMessageEncoder()` to create them. `finalBufferHash` is the SHA-256 hash of the whole message, and the creator of a buffer is the account which paid for it.

## Usage

```typescript
import {
  getCreateRealmInstruction,
  findRealmPda,
} from "@solana-programs/spl-governance";

// Create a new realm
const [realm] = await findRealmPda({ name: "my-dao" });

// Use the generated client functions
```

## License

Copyright © 2025 Ian Macalinao

Licensed under the Apache License, Version 2.0
