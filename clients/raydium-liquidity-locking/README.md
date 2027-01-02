# @solana-programs/raydium-liquidity-locking

[![npm version](https://img.shields.io/npm/v/@solana-programs/raydium-liquidity-locking.svg)](https://www.npmjs.com/package/@solana-programs/raydium-liquidity-locking)

TypeScript client for the liquidity locking program (Burn & Earn) of [Raydium](https://raydium.io), which locks liquidity forever, and gives the fees to the owner of an NFT. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/raydium-liquidity-locking
```

## Program

| Program | Program ID |
| --- | --- |
| Raydium liquidity locking program | `LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findClmmAuthorityPda` | Owner of the locked positions | `"program_authority_seed"` |
| `findCpAuthorityPda` | Owner of the locked LP tokens | `"lock_cp_authority_seed"` |
| `findLockedClmmPositionPda` | Locked position of the concentrated liquidity AMM | `"locked_position"`, fee nft mint |
| `findLockedCpLiquidityPda` | Locked LP tokens of a pool of the constant product AMM | `"locked_liquidity"`, fee nft mint |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchLockedCpLiquidityState,
  findLockedCpLiquidityPda,
} from "@solana-programs/raydium-liquidity-locking";

const [lockedLiquidity] = await findLockedCpLiquidityPda({ feeNftMint });
const { data } = await fetchLockedCpLiquidityState(rpc, lockedLiquidity);

console.log(data.poolId, data.lockedLpAmount, data.unclaimedLpAmount);
```

It locks positions of the constant product AMM ([`@solana-programs/raydium-cp-swap`](../raydium-cp-swap)) and of the concentrated liquidity AMM.

### Remaining accounts

`collectClmmFeesAndRewards` passes its remaining accounts on to the concentrated liquidity AMM, such as the extension of the tick array bitmap of the pool.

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

`idls/raydium_liquidity_locking.json` is the unmodified IDL account of the program on mainnet (`HzLkUWn57cdtyQNQLJpyu2EPF8qQAiGt4iuiEo1XnEFK`, version 0.1.0). `coda.config.ts` adds the address of the program, the PDAs, and the addresses of other programs.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents. They parse mainnet instructions of 3 of the 4 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `lockClmmPosition`

### License of the source

The source of the program is not public. Everything in this package comes from data on the chain. The PDA seeds were checked against mainnet accounts.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
