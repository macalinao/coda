# @solana-programs/squads-mesh

[![npm version](https://img.shields.io/npm/v/@solana-programs/squads-mesh.svg)](https://www.npmjs.com/package/@solana-programs/squads-mesh)

TypeScript client for the Squads Mesh multisig program. It is a variant of [Squads v3](../squads-v3) in which an external authority can change the multisig. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/squads-mesh
```

## Program

| Program | Program ID |
| --- | --- |
| Squads Mesh program | `SMPLVC8MxZ5Bf5EfF7PaMiTCxoBAcmkbM2vkrvMK8ho` |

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
} from "@solana-programs/squads-mesh";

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

`idls/mesh.json` is the unmodified IDL account of the program on mainnet (`G64dgFqVe8bjcWKCnWXkunxfbdN6Qi6f7XktL7cKohjY`, `mesh` version 0.0.1). `coda.config.ts` adds the address of the program and the PDAs.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents (except for `msInstruction`). They parse mainnet instructions of 8 of the 17 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `addAuthority`, `addMember`, `addMemberAndChangeThreshold`, `changeExternalAuthority`, `changeThreshold`, `rejectTransaction`, `removeMember`, `removeMemberAndChangeThreshold`, `setExternalExecute`

### License of the source

No public source of the program was found. Everything in this package comes from data on the chain, including the PDA seeds, which were checked against mainnet accounts.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
