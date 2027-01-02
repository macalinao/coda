# @solana-programs/save-lending

[![npm version](https://img.shields.io/npm/v/@solana-programs/save-lending.svg)](https://www.npmjs.com/package/@solana-programs/save-lending)

TypeScript client for the lending program of [Save](https://save.finance), which was named Solend. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/save-lending
```

## Program

| Program | Program ID |
| --- | --- |
| Save lending program | `So1endDq2YkqhipRh3WViPa8hdiSpxWy6z3Z6tMCpAo` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findLendingMarketAuthorityPda` | Signer of a lending market | lending market |
| `findMarketMetadataPda` | Metadata of a lending market | lending market, `"MetaData"` |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchReserve,
  getRedeemReserveCollateralInstructionAsync,
  getRefreshReserveInstruction,
} from "@solana-programs/save-lending";

const { data } = await fetchReserve(rpc, reserve);

const instructions = [
  getRefreshReserveInstruction({
    reserve,
    reserveLiquidityPythOracle: data.liquidityPythOracle,
    reserveLiquiditySwitchboardOracle: data.liquiditySwitchboardOracle,
  }),
  await getRedeemReserveCollateralInstructionAsync({
    sourceCollateral,
    destinationLiquidity,
    reserve,
    reserveCollateralMint: data.collateralMint,
    reserveLiquiditySupply: data.liquiditySupply,
    lendingMarket: data.lendingMarket,
    userTransferAuthority: owner,
    collateralAmount,
  }),
];
```

### Deposits and borrows are disabled

The program on mainnet, which was last upgraded on December 28, 2026, rejects deposits and borrows with error 59 (`DepositsAndBorrowsDisabled`). Repaying, withdrawing, redeeming, and liquidating still work.

### Units

Names with `Wad` or `Wads`, prices, and values are multiplied by 10^18.

### Obligations

`positions` holds the deposits of an obligation followed by its borrows. Decode them with `getObligationPositions`:

```typescript
import {
  fetchObligation,
  getObligationPositions,
} from "@solana-programs/save-lending";

const { data } = await fetchObligation(rpc, obligation);
const { deposits, borrows } = getObligationPositions(data);
```

### Remaining accounts

Add these as writable accounts after the others:

- `refreshObligation`: the reserves of the deposits and then of the borrows, in the order of the obligation.
- `withdrawObligationCollateral` and `withdrawObligationCollateralAndRedeemReserveCollateral`: the reserves of the deposits.
- `borrowObligationLiquidity`: the reserves of the deposits, and then, optionally, the token account which receives the host fee.

### Not included

The program rejects `LiquidateObligation` and `FlashLoan` as deprecated. Use `liquidateObligationAndRedeemReserveCollateral` and `flashBorrowReserveLiquidity` instead.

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

The program does not publish an IDL. `idls/save_lending.json` was written by hand from [`token-lending`](https://github.com/solendprotocol/solana-program-library/tree/d04ce00bbf4356c4fd32b3be38eb9760b696bb3e/token-lending) (version 2.0.2) of solendprotocol/solana-program-library at `d04ce00b`. The accounts come from the instruction builders and the processor, because the comments on the instructions are older. `coda.config.ts` contains what an IDL cannot express: the PDAs, the sizes which tell the accounts apart, the bytes, and the optional account.

The program on mainnet is newer than this source. The accounts and the instructions which are verified below were captured after its last upgrade, and error 59 comes from its logs. `withdrawObligationCollateral` and `redeemReserveCollateral` were checked by simulating them on mainnet.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless. They parse mainnet instructions of 6 of the 23 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `borrowObligationLiquidity`, `depositObligationCollateral`, `depositReserveLiquidity`, `depositReserveLiquidityAndObligationCollateral`, `donateToReserve`, `flashBorrowReserveLiquidity`, `flashRepayReserveLiquidity`, `forgiveDebt`, `initLendingMarket`, `initObligation`, `initReserve`, `redeemReserveCollateral`, `setLendingMarketOwnerAndConfig`, `setObligationCloseabilityStatus`, `updateMarketMetadata`, `updateReserveConfig`, `withdrawObligationCollateral`

### License of the source

solendprotocol/solana-program-library is licensed under the Apache License 2.0.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
