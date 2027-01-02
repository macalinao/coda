# @solana-programs/jupiter-swap

[![npm version](https://img.shields.io/npm/v/@solana-programs/jupiter-swap.svg)](https://www.npmjs.com/package/@solana-programs/jupiter-swap)

TypeScript client for the v6 swap aggregator program of [Jupiter](https://jup.ag). It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/jupiter-swap
```

## Program

| Program | Program ID |
| --- | --- |
| Jupiter v6 program | `JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findEventAuthorityPda` | Signer of the events of the program | `"__event_authority"` |
| `findProgramAuthorityPda` | Owner of the token accounts which routes with shared accounts use | `"authority"`, id |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  identifyJupiterSwapInstruction,
  JupiterSwapInstruction,
  parseRouteInstruction,
} from "@solana-programs/jupiter-swap";

if (
  identifyJupiterSwapInstruction(instruction) === JupiterSwapInstruction.Route
) {
  const { accounts, data } = parseRouteInstruction(instruction);
  console.log(data.inAmount, data.quotedOutAmount, data.slippageBps);
  console.log(data.routePlan.map(({ swap }) => swap.__kind));
  console.log(accounts.destinationMint.address);
}
```

The main use of this client is to decode swaps. Get the instructions of a new swap from the [Swap API](https://dev.jup.ag) of Jupiter, which finds the route.

`Swap` has a variant for each exchange. Jupiter adds variants often, so decoding the route of a new one fails until this client is updated.

### Remaining accounts

Every route takes the accounts of the exchanges as remaining accounts, in the order of `routePlan`.

### Trailing data

The newer routes can end with a list of pairs of a 64-bit and a 16-bit integer, which the IDL does not describe. The parse functions ignore it.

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

`idls/jupiter.json` is the unmodified IDL account of the program on mainnet (`C88XWfp26heEmDkmfSzeXP7Fd7GQJ2j9dDTUsyiZbUTa`, version 0.1.0), read on 2 January 2027. `coda.config.ts` adds the PDAs.

### What is verified

The tests decode a mainnet account, and check that encoding it again is lossless. They parse mainnet instructions of 10 of the 21 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `claim`, `claimToken`, `closeToken`, `closeWsolTokenAccount`, `createTokenAccount`, `createTokenLedger`, `exactOutRoute`, `exactOutRouteV2`, `sharedAccountsExactOutRouteV2`, `sharedAccountsRouteWithTokenLedger`, `withdrawTokenAccountExcessLamports`

### License of the source

The source of the program is not public. Everything in this package comes from data on the chain.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
