# @solana-programs/jupiter-dca

[![npm version](https://img.shields.io/npm/v/@solana-programs/jupiter-dca.svg)](https://www.npmjs.com/package/@solana-programs/jupiter-dca)

TypeScript client for the DCA program of [Jupiter](https://jup.ag), which splits a swap into recurring orders. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/jupiter-dca
```

## Program

| Program | Program ID |
| --- | --- |
| Jupiter DCA program | `DCA265Vj8a9CEuX1eb1LWRnDT7uK6q1xMipnNyatn23M` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findDcaPda` | Recurring order of a wallet | `"dca"`, user, input mint, output mint, application idx |
| `findEventAuthorityPda` | Signer of the events of the program | `"__event_authority"` |
| `findFeeAuthorityPda` | Owner of the accounts which collect the fees | `"fee"` |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchDca,
  getCloseDcaInstructionAsync,
} from "@solana-programs/jupiter-dca";

const { data } = await fetchDca(rpc, dca);

const close = await getCloseDcaInstructionAsync({
  user,
  dca,
  inputMint: data.inputMint,
  outputMint: data.outputMint,
  inAta: data.inAccount,
  outAta: data.outAccount,
  userInAta,
  userOutAta,
});
```

`openDcaV2` differs from `openDca` in that another account can pay for the accounts of the order.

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

`idls/dca.json` is the unmodified IDL account of the program on mainnet (`DxEPUzEaJVCjQDZRbqVcBXb5ZpB8bJr3S1G6HBtRMGxF`, version 0.1.0). `coda.config.ts` adds the address of the program and the PDAs. `closeDca` was checked by simulating it for open orders on mainnet.

### What is verified

The tests decode a mainnet account, and check that encoding it again is lossless and that its address is the PDA derived from its contents. They parse mainnet instructions of 4 of the 12 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `closeDca`, `deposit`, `endAndClose`, `fulfillDlmmFill`, `initiateDlmmFill`, `openDca`, `withdraw`, `withdrawFees`

### License of the source

The source of the program is not public. Everything in this package comes from data on the chain.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
