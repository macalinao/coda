# @solana-programs/svmgov

[![npm version](https://img.shields.io/npm/v/@solana-programs/svmgov.svg)](https://www.npmjs.com/package/@solana-programs/svmgov)

TypeScript client for the [Solana validator governance](https://github.com/solana-foundation/solana-governance) program (svmgov), with which validators and stakers vote on proposals by stake. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/svmgov
```

## Program

| Program | Program ID |
| --- | --- |
| Solana validator governance program | `govYkyQ3ePtGULAtY6V75qjWE8UH4vCUVQ1W4HdCAZU` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findGlobalConfigPda` | Settings of the program | `"global_config"` |
| `findProposalPda` | Proposal of a validator | `"proposal"`, seed, spl vote account |
| `findProposalIndexPda` | Number of proposals | `"index"` |
| `findSupportPda` | Support of a validator for voting on a proposal | `"support"`, proposal, spl vote account |
| `findVotePda` | Vote of a validator | `"vote"`, proposal, spl vote account |
| `findVoteOverridePda` | Vote of a stake account, which replaces the vote of its validator | `"vote_override"`, proposal, spl stake account, validator vote |
| `findVoteOverrideCachePda` | Votes of stake accounts which came before the vote of their validator | `"vote_override_cache"`, proposal, validator vote |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchMaybeVote,
  fetchProposal,
  findVotePda,
} from "@solana-programs/svmgov";

const { data } = await fetchProposal(rpc, proposal);
const [address] = await findVotePda({ proposal, splVoteAccount });
const vote = await fetchMaybeVote(rpc, address);

console.log(data.title, data.forVotesLamports, data.againstVotesLamports);
if (vote.exists) {
  // The basis points of the three choices add up to 10,000.
  console.log(vote.data.forVotesBp, vote.data.stake);
}
```

`castVote` and the other voting instructions need the Merkle proof of the stake of the voter. The accounts with it belong to the snapshot program, which this client does not include.

The IDL leaves out the supporters of a proposal. Their vote accounts follow each other from byte 916 of the `Proposal` account, and `numSupporters` is their number.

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

`idls/svmgov_program.json` is the unmodified IDL which the program publishes on mainnet with the Program Metadata program (`836SKoXmfvCEaKeiPRiyZhMPaXvepDnhUDEumvWaZCHb`, version 0.6.0-40200). `coda.config.ts` adds the PDAs.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents (except for `support`, `vote`, `voteOverride`, `voteOverrideCache`). They parse mainnet instructions of 5 of the 14 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `acceptAdmin`, `createProposal`, `finalizeProposal`, `flushMerkleRoot`, `initializeConfig`, `initializeIndex`, `nominateAdmin`, `retallySupport`, `supportProposal`

### License of the source

solana-foundation/solana-governance is licensed under the Apache License 2.0.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
