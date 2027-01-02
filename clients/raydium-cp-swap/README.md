# @solana-programs/raydium-cp-swap

[![npm version](https://img.shields.io/npm/v/@solana-programs/raydium-cp-swap.svg)](https://www.npmjs.com/package/@solana-programs/raydium-cp-swap)

TypeScript client for the constant product AMM (CPMM) of [Raydium](https://raydium.io), which supports SPL Token 2022. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/raydium-cp-swap
```

## Program

| Program | Program ID |
| --- | --- |
| Raydium constant product AMM | `CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findAmmConfigPda` | Fees of a kind of pool | `"amm_config"`, index (big-endian) |
| `findAuthorityPda` | Owner of the vaults, and mint authority of the LP tokens, of every pool | `"vault_and_lp_mint_auth_seed"` |
| `findCreatorFeeSharePda` | Share of the creator fees which a creator gets | `"creator_fee_share"`, creator, amm config |
| `findLpMintPda` | Mint of the LP tokens of a pool | `"pool_lp_mint"`, pool state |
| `findObservationStatePda` | Price history of a pool | `"observation"`, pool state |
| `findPermissionPda` | Permission to create pools on behalf of others | `"permission"`, permission authority |
| `findPoolStatePda` | Pool of two tokens with the standard address. A pool can also have any other address, if it signs its creation | `"pool"`, amm config, token 0 mint, token 1 mint |
| `findPoolVaultPda` | Token account of a pool | `"pool_vault"`, pool state, token mint |
| `findSupportMintAssociatedPda` | Permission to create pools with an SPL Token 2022 mint | `"support_mint"`, token mint |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchAmmConfig,
  fetchPoolState,
  getSwapBaseInputInstructionAsync,
} from "@solana-programs/raydium-cp-swap";

const { data: pool } = await fetchPoolState(rpc, poolState);
const { data: config } = await fetchAmmConfig(rpc, pool.ammConfig);
console.log(config.tradeFeeRate);

const swap = await getSwapBaseInputInstructionAsync({
  payer: wallet,
  ammConfig: pool.ammConfig,
  poolState,
  inputTokenAccount,
  outputTokenAccount,
  inputVault: pool.token0Vault,
  outputVault: pool.token1Vault,
  inputTokenProgram: pool.token0Program,
  outputTokenProgram: pool.token1Program,
  inputTokenMint: pool.token0Mint,
  outputTokenMint: pool.token1Mint,
  observationState: pool.observationKey,
  amountIn,
  minimumAmountOut,
});
```

Fee rates are in millionths. The mints of a pool are sorted by address. `findPoolStatePda` only finds the pools with the standard address. Other pools have the address of a keypair.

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

`idls/raydium_cp_swap.json` is the unmodified IDL which the program publishes on mainnet with the Program Metadata program (`FHuJXL7cEttfHk4sXdTAXVaRymBdKfVs7ZH6cMgA1ihk`, version 0.2.0). `coda.config.ts` adds the PDAs, which were compared with [raydium-io/raydium-cp-swap](https://github.com/raydium-io/raydium-cp-swap/tree/4de13496fb3d80a69265cc9765f497f13a877908) at `4de13496`.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents (except for `poolState`). They parse mainnet instructions of 5 of the 21 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `closeCreatorFeeShare`, `closePermissionPda`, `closeSupportMintAssociated`, `collectCreatorFeePermissionless`, `collectExcessLamports`, `collectProtocolFee`, `createAmmConfig`, `createCreatorFeeShare`, `createPermissionPda`, `createSupportMintAssociated`, `deposit`, `initialize`, `initializeV2`, `initializeWithPermission`, `updateAmmConfig`, `updatePoolStatus`

### License of the source

raydium-io/raydium-cp-swap is licensed under the Apache License 2.0.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
