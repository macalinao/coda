# @solana-programs/squads-v4

[![npm version](https://img.shields.io/npm/v/@solana-programs/squads-v4.svg)](https://www.npmjs.com/package/@solana-programs/squads-v4)

TypeScript client for the [Squads](https://squads.so) v4 multisig program. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/squads-v4
```

## Program

| Program | Program ID |
| --- | --- |
| Squads v4 program | `SQDS4ep65T869zMMBKyuUq6aD6EgTu8psMjkvj52pCf` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findBatchTransactionPda` | Transaction in a batch | `"multisig"`, multisig, `"transaction"`, batch index, `"batch_transaction"`, transaction index |
| `findEphemeralSignerPda` | Additional signer of a vault transaction | `"multisig"`, transaction, `"ephemeral_signer"`, ephemeral signer index |
| `findMultisigPda` | Members and settings of a multisig | `"multisig"`, `"multisig"`, create key |
| `findProgramConfigPda` | Settings of the program, such as the fee to create a multisig | `"multisig"`, `"program_config"` |
| `findProposalPda` | Votes on a transaction of a multisig | `"multisig"`, multisig, `"transaction"`, transaction index, `"proposal"` |
| `findSpendingLimitPda` | Amount which members can spend without a proposal | `"multisig"`, multisig, `"spending_limit"`, create key |
| `findTransactionPda` | Vault transaction, config transaction, or batch of a multisig | `"multisig"`, multisig, `"transaction"`, transaction index |
| `findTransactionBufferPda` | Message of a vault transaction, which is uploaded in parts | `"multisig"`, multisig, `"transaction_buffer"`, creator, buffer index |
| `findVaultPda` | Wallet of a multisig, which holds its assets | `"multisig"`, multisig, `"vault"`, vault index |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchMultisig,
  findProposalPda,
  findVaultPda,
  getProposalApproveInstruction,
} from "@solana-programs/squads-v4";

const { data } = await fetchMultisig(rpc, multisig);
const transactionIndex = data.transactionIndex;

// The account which holds the assets, not the multisig account.
const [vault] = await findVaultPda({ multisig, vaultIndex: 0 });
const [proposal] = await findProposalPda({ multisig, transactionIndex });

const approve = getProposalApproveInstruction({
  multisig,
  member,
  proposal,
  memo: null,
});
```

### Transaction messages

`vaultTransactionCreate` and `batchAddTransaction` take the message of the transaction as bytes. Encode them with `getTransactionMessageEncoder`, whose lists have `u8` and `u16` lengths. The program stores the message as a `VaultTransactionMessage` instead, whose lists have `u32` lengths.

### Remaining accounts

Append these to the accounts of the instruction:

| Instruction | Remaining accounts |
| --- | --- |
| `vaultTransactionExecute`, `batchExecuteTransaction` | The address lookup tables of the message, its static accounts, and the accounts which it loads from the tables |
| `configTransactionExecute` | The spending limits which the transaction adds or removes (writable) |

Unused optional accounts are the address of the program, as usual for Anchor.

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

`idls/squads_multisig_program.json` is the IDL account of the program on mainnet (`6i4UjrDtkc7dqEmCyNDRfoxnAhDKSrY92u96Z74nRFdX`, version 2.0.0). That account is older than the deployed program, so the items it lacks were added from the IDL in the npm package [`@sqds/multisig`](https://www.npmjs.com/package/@sqds/multisig/v/2.1.4) 2.1.4: `proposalCancelV2`, the transaction buffers, and the errors 6040 to 6044. It refers to `SmallVec` types which it does not define. `coda.config.ts` defines them, and adds the PDAs.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents (except for `vaultBatchTransaction`). They parse mainnet instructions of 21 of the 36 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `multisigAddMember`, `multisigChangeThreshold`, `multisigCreate`, `multisigRemoveMember`, `multisigRemoveSpendingLimit`, `multisigSetRentCollector`, `multisigSetTimeLock`, `programConfigInit`, `programConfigSetAuthority`, `programConfigSetMultisigCreationFee`, `programConfigSetTreasury`, `transactionBufferClose`, `transactionBufferCreate`, `transactionBufferExtend`, `vaultTransactionCreateFromBuffer`

### License of the source

The source of the program is licensed under the AGPL-3.0, so nothing in this package was taken from it. The IDL was read from the chain, and the additions come from `@sqds/multisig`, which is licensed under the MIT License. The PDA seeds and the encoding of `SmallVec` were checked against mainnet accounts and instructions.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
