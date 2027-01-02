# @solana-programs/governance-program-library

[![npm version](https://img.shields.io/npm/v/@solana-programs/governance-program-library.svg)](https://www.npmjs.com/package/@solana-programs/governance-program-library)

TypeScript client for the voter-weight plugins of SPL Governance (the [governance-program-library](https://github.com/Mythic-Project/governance-program-library) used by Realms), generated using Coda CLI with full ESM support.

A plugin replaces the deposited token balance as the source of voting power in a realm. It writes a `VoterWeightRecord` (and optionally a `MaxVoterWeightRecord`), which you then pass to the instructions of [`@solana-programs/spl-governance`](../spl-governance). The voter-stake-registry plugin has its own client: [`@solana-programs/voter-stake-registry`](../voter-stake-registry).

## Installation

```bash
bun add @solana-programs/governance-program-library
```

## Programs Included

| Program | Prefix | Program ID | Voting power comes from |
| --- | --- | --- | --- |
| nft-voter | `nftVoter` | `GnftV5kLjd67tvHpNGyodwWveEKivz3ZWvvE3Z4xi2iw` | NFTs of verified Token Metadata collections |
| core-voter | `coreVoter` | `cNFTHBQuERFVrbmks1UzqFQPBHzquRmoLbmgpHBbczF` | Metaplex Core assets of a collection |
| realm-voter | `realmVoter` | `GRmVtfLq2BPeWs5EDoQoZc787VYkhdkA11k63QM1Xemz` | Membership in any realm of a list of governance programs |
| token-haver | `tokenHaver` | `7gobfUihgoxA14RUnVaseoah89ggCgYAzgz1JoaPAXam` | Holding frozen ("locked") tokens of a list of mints |
| token-voter | `tokenVoter` | `HA99cuBQCCzZu1zuHN2qBxo2FBo1cxNLwKkdt6Prhy8v` | Deposits of several mints, including SPL Token 2022 |
| quadratic | `quadratic` | `quadCSapU8nTdLg73KHDnmdxKnJQsh7GUbu5tZfnRRr` | A quadratic function of another voter weight |
| bonk-plugin | `bonkPlugin` | `EoKpGErCsD4UEbbY6LX4MLWBUjmoAxqKdU4fdtLuzK6M` | SPL Token Staking deposits |
| gateway | `gateway` | `GgathUhdrCWRHowoRKACjgWhYHfxCEdBi5ViqYN6HVxk` | Another voter weight, gated by a Civic Pass |

realm-voter is only deployed on devnet. All the others are deployed on mainnet.

### Names

Every plugin has a `Registrar`, a `VoterWeightRecord`, and a `CreateRegistrar` instruction, so every account, instruction, type, and PDA is prefixed with the name of its program:

```
getNftVoterCreateRegistrarInstruction    getQuadraticCreateRegistrarInstruction
fetchNftVoterVoterWeightRecord           fetchQuadraticVoterWeightRecord
findNftVoterRegistrarPda                 findQuadraticRegistrarPda
NFT_VOTER_PROGRAM_ADDRESS                QUADRATIC_PROGRAM_ADDRESS
```

The only unprefixed type is `VoterWeightAction`, which all the plugins share.

### PDAs

| Helper | Seeds |
| --- | --- |
| `find<Program>RegistrarPda` | `"registrar"`, realm, governing token mint |
| `find<Program>VoterWeightRecordPda` | `"voter-weight-record"`, realm, governing token mint, governing token owner |
| `find<Program>MaxVoterWeightRecordPda` (nft, core, realm, and token voter) | `"max-voter-weight-record"`, realm, governing token mint |
| `findTokenVoterVoterPda` | registrar, `"voter"`, voter authority |
| `findTokenVoterVoterWeightRecordPda` | registrar, `"voter-weight-record"`, voter authority |
| `findNftVoterNftVoteRecordPda` | `"nft-vote-record"`, proposal, NFT mint |
| `findCoreVoterAssetVoteRecordPda` | `"nft-vote-record"`, proposal, asset |
| `findBonkPluginStakeDepositRecordPda` | `"stake-deposit-record"`, voter weight record |

token-voter derives its voter weight record differently from the other plugins. The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  findNftVoterNftVoteRecordPda,
  findNftVoterRegistrarPda,
  findNftVoterVoterWeightRecordPda,
  getNftVoterCastNftVoteInstruction,
} from "@solana-programs/governance-program-library";
import { AccountRole } from "@solana/kit";

const [registrar] = await findNftVoterRegistrarPda({
  realm,
  governingTokenMint,
});
const [voterWeightRecord] = await findNftVoterVoterWeightRecordPda({
  realm,
  governingTokenMint,
  governingTokenOwner: voter.address,
});
const [nftVoteRecord] = await findNftVoterNftVoteRecordPda({
  proposal,
  nftMint,
});

const castNftVote = getNftVoterCastNftVoteInstruction({
  registrar,
  voterWeightRecord,
  voterTokenOwnerRecord,
  voterAuthority: voter,
  payer: voter,
  proposal,
});

// Send this in the same transaction as the castVote instruction of spl-governance.
const instruction = {
  ...castNftVote,
  accounts: [
    ...castNftVote.accounts,
    { address: nftTokenAccount, role: AccountRole.READONLY },
    { address: nftMetadata, role: AccountRole.READONLY },
    { address: nftVoteRecord, role: AccountRole.WRITABLE },
  ],
};
```

### Remaining accounts

Several instructions read accounts which their IDLs do not mention. Append them to the accounts of the instruction:

| Instruction | Remaining accounts |
| --- | --- |
| `nftVoterCastNftVote` | For each NFT: token account, metadata, NFT vote record (writable) |
| `nftVoterUpdateVoterWeightRecord` | For each NFT: token account, metadata |
| `coreVoterCastNftVote` | For each asset: asset, asset vote record (writable) |
| `coreVoterUpdateVoterWeightRecord` | Each asset |
| `nftVoterRelinquishNftVote`, `coreVoterRelinquishNftVote` | Each vote record (writable) |
| `tokenHaverUpdateVoterWeightRecord` | Each token account |
| `tokenVoterDeposit`, `tokenVoterWithdraw` | The extra accounts of the transfer hook, for SPL Token 2022 mints which have one |
| `tokenVoterCloseVoter` | Each token vault to close (writable) |
| `bonkPluginUpdateVoterWeightRecord` | Each stake deposit receipt. `stakeReceiptsCount` must be their number |
| `quadraticCreateRegistrar`, `quadraticConfigureRegistrar`, `gatewayCreateRegistrar`, `gatewayConfigureRegistrar` | The program ID of the previous plugin, if `usePreviousVoterWeightPlugin` is set |

Set `tokenProgram` in the token-voter instructions if the mint belongs to SPL Token 2022. It defaults to SPL Token.

## Development

This client is generated from the IDLs of the plugins using Coda CLI:

```bash
# Generate the client from idls/
bun run codegen

# Build the TypeScript
bun run build

# Decode and rebuild the captured mainnet accounts and instructions
bun run test
```

### Sources of the IDLs

The files in `idls/` are unmodified. `coda.config.ts` contains every change made to them.

| IDL | Source |
| --- | --- |
| `nft_voter.json`, `realm_voter.json`, `token_haver.json`, `quadratic.json`, `gateway.json` | [`src/`](https://github.com/Mythic-Project/governance-program-library/tree/1abc9987c2f24c24e241eae9a3b5d99fddf38a06/src) of Mythic-Project/governance-program-library at `1abc9987` |
| `core_voter.json` | IDL account of the program on mainnet (`EouWkGAoqwMFKAgpnmadcg7VBxuyjQienmzdxbAzr1R`, version 0.2.2) |
| `token_voter.json`, `bonk_plugin.json` | [`BonkVotePlugin/`](https://github.com/Mythic-Project/governance-ui/tree/8c2aa483af7a876dee901625e5a9ed1098e59e88/BonkVotePlugin) of Mythic-Project/governance-ui at `8c2aa483` |

An IDL published on chain is not always the best source:

- The one of gateway is outdated. It lists six accounts for `createVoterWeightRecord`, while the deployed program takes four.
- The one of token-haver is empty, and the other programs have none.
- The `token_voter.json` in governance-program-library is outdated too. It lacks the `voterWeightRecord` account of `closeVoter` and the `mintSupply` of `VotingMintConfig`.

The accounts and arguments of all the instructions were compared with the Rust source of the programs: governance-program-library at the commit above, and for gateway [solana-labs/governance-program-library](https://github.com/solana-labs/governance-program-library/tree/c7a49fa2/programs/gateway) at `c7a49fa2`. So were the parts which `coda.config.ts` adds:

- PDA seeds.
- `NftVoteRecord` of nft-voter, `AssetVoteRecord` of core-voter, and the two voter weight records of token-voter, which are not in the IDLs.
- Errors of nft-voter, realm-voter, quadratic, and gateway.
- The `payer` of `tokenHaverConfigureMints` is writable. The program transfers lamports from it, but its source and IDL do not mark it as such.

### Not included

- **core-attribute-voter**: it has no published IDL, it is not deployed on mainnet, and its devnet deployment does not match the published source.
- **`CloseAccounts`** of nft-voter, token-voter, and bonk-plugin and **`CloseVaults`** of token-voter: the programs deployed on mainnet have these instructions, but neither their source nor an IDL is public.

### Licenses of the sources

Both governance-program-library repositories and governance-ui contain the text of the Apache License 2.0 in their `LICENSE` file, although their `package.json` files say MIT.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
