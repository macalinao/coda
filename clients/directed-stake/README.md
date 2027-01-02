# @solana-programs/directed-stake

[![npm version](https://img.shields.io/npm/v/@solana-programs/directed-stake.svg)](https://www.npmjs.com/package/@solana-programs/directed-stake)

TypeScript client for the [directed stake](https://github.com/SolanaVault/directed-stake) program of The Vault, with which holders of vSOL choose a validator. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/directed-stake
```

## Program

| Program | Program ID |
| --- | --- |
| Directed stake program | `DStkUE3DjxBhVwEGNzv89eni1p7LpYuHSxxm1foggbEv` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findDirectorPda` | Validator which an authority directs its stake to | `"director"`, authority |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchMaybeDirector,
  findDirectorPda,
  getInitDirectorInstructionAsync,
  getSetStakeTargetInstructionAsync,
} from "@solana-programs/directed-stake";

const [address] = await findDirectorPda({ authority: authority.address });
const director = await fetchMaybeDirector(rpc, address);

const instructions = [
  ...(director.exists
    ? []
    : [await getInitDirectorInstructionAsync({ authority, payer: authority })]),
  await getSetStakeTargetInstructionAsync({
    authority,
    stakeTarget: validatorVoteAccount,
  }),
];
```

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

The program does not publish its IDL on the chain. `idls/directed_stake.json` is the unmodified [`idlRaw.json`](https://github.com/SolanaVault/directed-stake/blob/583d115437d4564706ff13060091d2f27764b376/packages/directed-stake/src/idlRaw.json) (version 0.1.0) of SolanaVault/directed-stake at `583d1154`. `coda.config.ts` adds the PDA.

### What is verified

The tests decode a mainnet account, and check that encoding it again is lossless. They parse a mainnet instruction of every kind, build it again, and compare the accounts and the data. They were captured in January 2027.

### License of the source

SolanaVault/directed-stake is licensed under the Apache License 2.0.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
