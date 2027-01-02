# @solana-programs/jupiter-limit-order

[![npm version](https://img.shields.io/npm/v/@solana-programs/jupiter-limit-order.svg)](https://www.npmjs.com/package/@solana-programs/jupiter-limit-order)

TypeScript client for the Limit Order v2 program of [Jupiter](https://jup.ag). It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/jupiter-limit-order
```

## Program

| Program | Program ID |
| --- | --- |
| Jupiter Limit Order v2 program | `j1o2qRpjcyUwEvwtcfhEQefh773ZgjxcVRry7LDqg5X` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findEventAuthorityPda` | Signer of the events of the program | `"__event_authority"` |
| `findFeePda` | Fees of the program, and the owner of the accounts which collect them | `"fee"` |
| `findOrderPda` | Limit order of a wallet | `"order"`, maker, unique id |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchOrder,
  getCancelOrderInstructionAsync,
} from "@solana-programs/jupiter-limit-order";

const { data } = await fetchOrder(rpc, order);

const cancel = await getCancelOrderInstructionAsync({
  signer: maker,
  maker: maker.address,
  order,
  inputMintReserve: data.inputMintReserve,
  makerInputMintAccount,
  inputMint: data.inputMint,
  inputTokenProgram: data.inputTokenProgram,
});
```

Timestamps are in seconds. An order without an `expiredAt` does not expire.

### Remaining accounts

`fillOrder` takes the accounts of the swap as remaining accounts.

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

`idls/limit_order_2.json` is the IDL account of the program on mainnet (`AT3kDBuUxx72dHzk62HTnMeoAcNEEtydEK6twXXW65ku`, version 0.1.0) with two changes:

- The `unique_id` seed of the `order` account refers to `params.unique_id`, which is where the argument is.
- `InitializeOrderParams` has a last field named `reserved`. The published IDL is outdated: simulations of mainnet transactions show that the program fails with `InstructionDidNotDeserialize` without another optional 64-bit integer. Its meaning is not public. Every observed transaction passes 0 or nothing.

`coda.config.ts` adds the PDAs.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents. They parse mainnet instructions of 3 of the 8 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `cancelDustOrder`, `flashFillOrder`, `preFlashFillOrder`, `updateFee`, `withdrawFee`

### License of the source

The source of the program is not public. Everything in this package comes from data on the chain.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
