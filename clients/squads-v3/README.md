# @solana-programs/squads-v3

[![npm version](https://img.shields.io/npm/v/@solana-programs/squads-v3.svg)](https://www.npmjs.com/package/@solana-programs/squads-v3)

TypeScript client for the Squads v3 multisig program (squads-mpl). New multisigs use [`@solana-programs/squads-v4`](../squads-v4) instead. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/squads-v3
```

## Program

| Program | Program ID |
| --- | --- |
| Squads v3 program | `SMPLecH534NA9acpos4G6x7uf3LWbCAwZQE9e8ZekMu` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findAuthorityPda` | Wallet of a multisig. The one with the index 1 is its main vault | `"squad"`, multisig, authority index, `"authority"` |
| `findInstructionPda` | Instruction of a transaction | `"squad"`, transaction, instruction index, `"instruction"` |
| `findMultisigPda` | Members and settings of a multisig | `"squad"`, create key, `"multisig"` |
| `findTransactionPda` | Transaction of a multisig, and the votes on it | `"squad"`, multisig, transaction index, `"transaction"` |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchMs,
  findAuthorityPda,
  findTransactionPda,
  getApproveTransactionInstruction,
} from "@solana-programs/squads-v3";

const { data } = await fetchMs(rpc, multisig);

// The main vault of a multisig has the authority index 1.
const [vault] = await findAuthorityPda({ multisig, authorityIndex: 1 });
const [transaction] = await findTransactionPda({
  multisig,
  transactionIndex: data.transactionIndex,
});

const approve = getApproveTransactionInstruction({
  multisig,
  transaction,
  member,
});
```

The names of the accounts are those of the program: `Ms` is a multisig, `MsTransaction` a transaction, and `MsInstruction` one of its instructions.

### Remaining accounts

`executeTransaction` reads the accounts of the instructions of the transaction from the remaining accounts. Its `accountList` argument has the index of each.

## Development

```bash
# Generate the client from idls/
bun run codegen

# Build the TypeScript
bun run build

# Decode and rebuild the captured mainnet accounts and instructions
bun run test
```

### Source of the IDL

`idls/squads_mpl.json` is the unmodified IDL account of the program on mainnet (`9zGNM8tRSWBR4QKBp8odZGYsStKQTG7FUJP78BS96Rn1`, version 1.3.0). `coda.config.ts` adds the address of the program and the PDAs.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents (except for `msInstruction`). They parse mainnet instructions of 8 of the 15 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `addAuthority`, `addMember`, `addMemberAndChangeThreshold`, `cancelTransaction`, `changeThreshold`, `removeMember`, `removeMemberAndChangeThreshold`

### License of the source

The source of the program is licensed under the AGPL-3.0, so nothing in this package was taken from it. The IDL was read from the chain, and the PDA seeds were checked against mainnet accounts.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
