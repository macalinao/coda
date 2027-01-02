# @solana-programs/mythic-metadata

[![npm version](https://img.shields.io/npm/v/@solana-programs/mythic-metadata.svg)](https://www.npmjs.com/package/@solana-programs/mythic-metadata)

TypeScript client for the [Mythic Metadata](https://github.com/Mythic-Project/metadata) program, which stores the public profiles of DAOs on Realms. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/mythic-metadata
```

## Program

| Program | Program ID |
| --- | --- |
| Mythic Metadata program | `metaThtkusoWYDvHBFXfvc93Z3d8iBeDZ4DVyq8SYVR` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findMetadataPda` | Metadata which an authority issued about a subject | `"mythic_metadata"`, `"metadata"`, metadata metadata key, issuing authority, subject |
| `findMetadataKeyPda` | Definition of a kind of metadata value | `"mythic_metadata"`, `"metadata_key"`, id |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchMaybeMetadata,
  fetchMetadataKey,
  findMetadataKeyPda,
  findMetadataPda,
} from "@solana-programs/mythic-metadata";
import { getUtf8Decoder } from "@solana/kit";

const [profileKey] = await findMetadataKeyPda({ id: profileKeyId });
const [address] = await findMetadataPda({
  metadataMetadataKey: profileKey,
  issuingAuthority: nativeTreasury,
  subject: realm,
});
const profile = await fetchMaybeMetadata(rpc, address);

if (profile.exists) {
  for (const { metadataKeyId, value } of profile.data.items) {
    const [keyAddress] = await findMetadataKeyPda({ id: metadataKeyId });
    const key = await fetchMetadataKey(rpc, keyAddress);
    console.log(key.data.label, getUtf8Decoder().decode(value));
  }
}
```

A `Metadata` account belongs to a subject, such as a realm, and to the authority which issued it. Its items, and those of its collections, refer to a `MetadataKey` by ID, which has the name, the label, and the content type of the value.

### Remaining accounts

`appendMetadataItems` reads the metadata key of each value from the remaining accounts. Append them to the accounts of the instruction, in the order of `value`.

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

`idls/mythic_metadata.json` is the unmodified IDL account of the program on mainnet (`6vS68zPizvkVke5gB3eG4czyRa8HboXgapyPMRWoGpU5`, version 0.1.0). The accounts, the arguments, and the PDA seeds which `coda.config.ts` adds were compared with [Mythic-Project/metadata](https://github.com/Mythic-Project/metadata/tree/0faca3f6965ee32ae581c60a871fd3c3e470576f) at `0faca3f6`.

### What is verified

The tests decode mainnet accounts of every type, and check that encoding them again is lossless and that their addresses are the PDAs derived from their contents. They parse mainnet instructions of 4 of the 10 kinds, build them again, and compare the accounts and the data. They were captured in January 2027.

These did not occur in the mainnet transactions that were sampled, so they are only as good as the source of the IDL:

- Instructions: `appendMetadataCollection`, `createMetadataKey`, `removeMetadataCollection`, `removeMetadataItem`, `revokeCollectionUpdateAuthority`, `setCollectionUpdateAuthority`

### License of the source

Mythic-Project/metadata is licensed under the Apache License 2.0.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
