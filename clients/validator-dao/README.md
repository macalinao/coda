# @solana-programs/validator-dao

[![npm version](https://img.shields.io/npm/v/@solana-programs/validator-dao.svg)](https://www.npmjs.com/package/@solana-programs/validator-dao)

TypeScript client for the Solana validator DAO program, with which the native treasury of a DAO on SPL Governance stakes SOL with a validator. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/validator-dao
```

## Program

| Program | Program ID |
| --- | --- |
| Validator DAO program | `AwyKDr1Z5BfdvK3jX1UWopyjsJSV5cq4cuJpoYLofyEn` |

## Usage

```typescript
import { getStakeInstruction } from "@solana-programs/validator-dao";

const stake = getStakeInstruction({
  governanceId,
  governanceNativeTreasuryAccount: treasury,
  daoStakeAccount,
  payer: treasury,
  validatorVoteKey,
  governanceProgram,
  seed: 0,
  lamports: 1_000_000_000n,
});
```

The IDL does not say how the address of `daoStakeAccount` is derived, so this package has no helper for it.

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

`idls/solana_validator_dao.json` is the unmodified IDL account of the program on mainnet (`GnhBKwcWcqUwSLoheNKQLvdu6v3fFR9mUaQnw6Ci8jmP`, version 0.1.0). `coda.config.ts` adds the address of the program and the defaults.

### What is verified

The test parses a mainnet instruction of the only kind, builds it again, and compares the accounts and the data. It was captured in January 2027.

### License of the source

No license of the source was found. Everything in this package comes from data on the chain.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
