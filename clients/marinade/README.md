# @solana-programs/marinade

[![npm version](https://img.shields.io/npm/v/@solana-programs/marinade.svg)](https://www.npmjs.com/package/@solana-programs/marinade)

TypeScript client for the liquid staking program of [Marinade](https://marinade.finance), which mints mSOL. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/marinade
```

## Program

| Program | Program ID |
| --- | --- |
| Marinade program | `MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findDuplicationFlagPda` | Exists if a validator is in the list of validators | state, `"unique_validator"`, validator vote |
| `findLiqPoolMsolLegAuthorityPda` | Owner of the mSOL in the liquidity pool | state, `"liq_st_sol_authority"` |
| `findLiqPoolSolLegPda` | SOL in the liquidity pool | state, `"liq_sol"` |
| `findLpMintAuthorityPda` | Mint authority of the LP token | state, `"liq_mint"` |
| `findMsolMintAuthorityPda` | Mint authority of mSOL | state, `"st_mint"` |
| `findReservePda` | SOL which is not staked yet | state, `"reserve"` |
| `findStakeDepositAuthorityPda` | Staker of the stake accounts | state, `"deposit"` |
| `findStakeWithdrawAuthorityPda` | Withdrawer of the stake accounts | state, `"withdraw"` |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchState,
  getDepositInstructionAsync,
} from "@solana-programs/marinade";
import { address } from "@solana/kit";

const MARINADE_STATE = address("8szGkuLTAux9XMgZ2vtY39jVSowEcpBfFfD8hXSEqdGC");
const { data } = await fetchState(rpc, MARINADE_STATE);

const deposit = await getDepositInstructionAsync({
  state: MARINADE_STATE,
  msolMint: data.msolMint,
  liqPoolMsolLeg: data.liqPool.msolLeg,
  transferFrom: wallet,
  mintTo: msolTokenAccount,
  lamports: 1_000_000_000n,
});
```

`msolPrice` is the price of mSOL in SOL, multiplied by 2^32.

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

`idls/marinade_finance.json` is the unmodified IDL account of the program on mainnet (`9jWC3EixD3D7ChMrrSRw3opnGHQ8YxZGJqGkzcup3tAn`, version 0.1.0). `coda.config.ts` adds the address of the program and the PDAs. `claim` was checked by simulating it for open tickets on mainnet.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless. They parse mainnet instructions of 10 of the 29 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `addLiquidity`, `addValidator`, `changeAuthority`, `claim`, `configLp`, `configMarinade`, `configValidatorSystem`, `createCanonicalStake`, `deactivateStake`, `depositStakeAccount`, `emergencyUnstake`, `finalizeDelinquentUpgrade`, `initialize`, `pause`, `reallocStakeList`, `reallocValidatorList`, `removeValidator`, `resume`, `setValidatorScore`

### License of the source

The license of the source of the program restricts its use, so nothing in this package was taken from it. The IDL was read from the chain, and the PDA seeds were checked against mainnet accounts.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
