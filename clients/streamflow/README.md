# @solana-programs/streamflow

[![npm version](https://img.shields.io/npm/v/@solana-programs/streamflow.svg)](https://www.npmjs.com/package/@solana-programs/streamflow)

TypeScript client for the [Streamflow](https://streamflow.finance) program, which streams and vests tokens. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/streamflow
```

## Program

| Program | Program ID |
| --- | --- |
| Streamflow program | `strmRqUCoQUgGUan5YhzUZa6KqdzwX5L6FpUxfmKg5m` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findEscrowTokensPda` | Token account with the locked tokens of a stream | `"strm"`, metadata |
| `findStreamPda` | Stream which one of the V2 instructions created | `"strm-met"`, mint, payer, nonce (big-endian) |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchStream,
  getCancelInstructionAsync,
} from "@solana-programs/streamflow";

const { data } = await fetchStream(rpc, stream);

const cancel = await getCancelInstructionAsync({
  authority: sender,
  sender: data.sender,
  senderTokens: data.senderTokens,
  recipient: data.recipient,
  recipientTokens: data.recipientTokens,
  metadata: stream,
  escrowTokens: data.escrowTokens,
  streamflowTreasuryTokens: data.streamflowTreasuryTokens,
  partner: data.partner,
  partnerTokens: data.partnerTokens,
  mint: data.mint,
});
```

The instructions call the stream account `metadata`. `findStreamPda` only derives the streams which the `V2` instructions created. All the others have the address of a keypair.

Pass `escrowTokens` if the stream has an `oldMetadata`, because the builders derive it from the current address.

The app of Streamflow adds 10 zero bytes to the data of some instructions. The program does not require them, and the parse functions ignore them.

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

`idls/streamflow.json` is the IDL account of the program on mainnet (`8i4Dx1At9cusc86r44THGNnq8eTgoTTpNTF8N63Lm7t9`, `timelock` version 0.1.0), which is outdated and has no accounts. These parts come from the [`streamflow-sdk`](https://github.com/streamflow-finance/rust-sdk/tree/63df7d7b831340daa27f31d007eec2a98380364c/programs/streamflow-sdk) crate (version 0.15.0) at `63df7d7b`:

- The `createV2`, `createUncheckedV2`, `createUncheckedWithPayerV2`, and `transferSender` instructions, and the last four arguments of `update`, which were added to the IDL.
- The `Stream` account, the PDAs, the addresses of Streamflow, and the accounts which `cancel` and `withdraw` write to, which are in `coda.config.ts`.

The program also has the `ClaimFee`, `ClaimRoutedFee`, and `PopulateContract` instructions. Neither source describes them, so this client does not identify them.

The arguments of `update`, the writable mint of `cancel` and `withdraw`, and `pause` were checked by simulating them against streams on mainnet.

### What is verified

The tests decode a mainnet account, and check that encoding it again is lossless and that its address is the PDA derived from its contents. They parse mainnet instructions of 6 of the 14 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `createUnchecked`, `createUncheckedV2`, `createUncheckedWithPayerV2`, `pause`, `topup`, `transferRecipient`, `unpause`, `update`

### License of the source

The `streamflow-sdk` crate is licensed under the MIT License. Nothing was taken from the TypeScript SDK, which is licensed under the GPL-3.0.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
