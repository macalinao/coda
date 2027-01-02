# @solana-programs/raydium-launchpad

[![npm version](https://img.shields.io/npm/v/@solana-programs/raydium-launchpad.svg)](https://www.npmjs.com/package/@solana-programs/raydium-launchpad)

TypeScript client for the LaunchLab program of [Raydium](https://raydium.io), which launches tokens on bonding curves. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/raydium-launchpad
```

## Program

| Program | Program ID |
| --- | --- |
| Raydium LaunchLab program | `LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findAuthorityPda` | Owner of the vaults of every pool | `"vault_auth_seed"` |
| `findCreatorFeeVaultPda` | Token account with the fees of a creator | `"creator_fee_vault_seed"`, creator, quote mint |
| `findCreatorFeeVaultAuthorityPda` | Owner of the creator fee vaults | `"creator_fee_vault_auth_seed"` |
| `findEventAuthorityPda` | Signer of the events of the program | `"__event_authority"` |
| `findGlobalConfigPda` | Settings of a kind of pool | `"global_config"`, quote token mint, curve type, index |
| `findPlatformAllowConfigPda` | Permission of a platform to use a global config | `"platform_allow_config"`, platform config, global config |
| `findPlatformConfigPda` | Settings of a platform which launches tokens | `"platform_config"`, platform admin |
| `findPlatformCurveRulePda` | Limits of a platform for the curves of its pools | `"platform_curve_rule"`, platform config, global config |
| `findPlatformFeeVaultPda` | Token account with the fees of a platform | `"platform_fee_vault_seed"`, platform config, quote mint |
| `findPlatformFeeVaultAuthorityPda` | Owner of the platform fee vaults | `"platform_fee_vault_auth_seed"` |
| `findPoolStatePda` | Bonding curve of a token | `"pool"`, base mint, quote mint |
| `findPoolVaultPda` | Token account of a pool | `"pool_vault"`, pool state, token mint |
| `findVestingRecordPda` | Vested tokens of a beneficiary | `"pool_vesting"`, pool state, beneficiary |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchPoolState,
  findPoolStatePda,
  getClaimVestedTokenInstructionAsync,
} from "@solana-programs/raydium-launchpad";

const [poolState] = await findPoolStatePda({ baseMint, quoteMint });
const { data } = await fetchPoolState(rpc, poolState);

const claim = await getClaimVestedTokenInstructionAsync({
  beneficiary: wallet,
  poolState,
  baseVault: data.baseVault,
  baseTokenMint: baseMint,
});
```

Tokens which finished their curve are traded in a pool of [`@solana-programs/raydium-cp-swap`](../raydium-cp-swap), or of the older AMM of Raydium.

### Remaining accounts

The IDL leaves out some accounts that Raydium sends after the others:

- `buyExactIn`, `buyExactOut`, `sellExactIn`, and `sellExactOut`: the system program, and then the writable fee vaults of the platform (`findPlatformFeeVaultPda`) and of the creator of the pool (`findCreatorFeeVaultPda`).
- `initializeV2` and `initializeWithToken2022`: `findPlatformAllowConfigPda` and `findPlatformCurveRulePda`.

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

`idls/raydium_launchpad.json` is the unmodified IDL which the program publishes on mainnet with the Program Metadata program (`9VQi55u948cj5z2PYq97jceWs62zFkbbrsP38pS567Ww`, version 0.2.0). The Anchor IDL account of the program is older. `coda.config.ts` adds the PDAs, whose seeds are in the IDL too.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents (except for `platformConfig`). They parse mainnet instructions of 13 of the 28 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `buyExactOut`, `claimPlatformFee`, `closePlatformAllowConfig`, `closePlatformCurveRule`, `collectExcessLamports`, `collectFee`, `collectMigrateFee`, `createConfig`, `createVestingAccount`, `initialize`, `migrateToAmm`, `migrateToCpswap`, `removePlatformCurveRule`, `sellExactOut`, `updateConfig`

### License of the source

The source of the program is not public. Everything in this package comes from data on the chain.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
