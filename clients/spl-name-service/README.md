# @solana-programs/spl-name-service

[![npm version](https://img.shields.io/npm/v/@solana-programs/spl-name-service.svg)](https://www.npmjs.com/package/@solana-programs/spl-name-service)

TypeScript client for the [SPL Name Service](https://github.com/solana-labs/solana-program-library/tree/264ca72de06b0c2b45c0b15d298000fe3f82db2e/name-service) program, which stores the `.sol` domains of the Solana Name Service. It is generated using Coda CLI with full ESM support.

## Installation

```bash
bun add @solana-programs/spl-name-service
```

## Program

| Program | Program ID |
| --- | --- |
| SPL Name Service program | `namesLPneVptA9Z5rqUDD9tMTWEJwofgaYwp8cawRkX` |

### PDAs

| Helper | Account | Seeds |
| --- | --- | --- |
| `findNameRecordPda` | Name record of a hashed name | hashed name, name class, parent name |

The `Async` instruction builders fill in the PDAs that can be derived from the other accounts and arguments.

## Usage

```typescript
import {
  fetchNameRecord,
  findNameRecordPda,
  getTransferInstruction,
  hashName,
} from "@solana-programs/spl-name-service";
import { address } from "@solana/kit";

// The record of the .sol domain itself, which is the parent of every domain.
const SOL_TLD = address("58PwtjSDuFHuUkYjH9BYnnQKHfwo9reZhC2zMJv9JPkx");
const NO_CLASS = address("11111111111111111111111111111111");

const [domain] = await findNameRecordPda({
  hashedName: await hashName("bonfida"),
  nameClass: NO_CLASS,
  parentName: SOL_TLD,
});
const record = await fetchNameRecord(rpc, domain);

const transfer = getTransferInstruction({
  nameAccount: domain,
  nameOwner: owner,
  newOwner,
});
```

`hashName` adds the prefix of the program and hashes the result with SHA-256. Pass a single label to it, without its parent.

### Optional accounts

The program reads its accounts by position, and takes the presence of an optional account as its use:

- `transfer` needs `nameClass` to sign if the record has a class.
- The owner of the parent record can sign `transfer` and `update` in place of the owner, if you pass `parentName`.
- The class signs `update` in place of the owner if the record has one.
- `transfer` can only take `parentName` together with `nameClass`. Pass the default address if the record has no class.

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

The program does not publish an IDL. `idls/spl_name_service.json` was written by hand from [`name-service/program`](https://github.com/solana-labs/solana-program-library/tree/264ca72de06b0c2b45c0b15d298000fe3f82db2e/name-service/program) (version 0.3.0) of solana-labs/solana-program-library at `264ca72d`. `coda.config.ts` contains what an IDL cannot express: the PDA, the data without a length prefix, and the optional accounts.

### What is verified

The tests decode a mainnet account, and check that encoding it again is lossless and that its address is the PDA derived from its contents. They parse a mainnet instruction of every kind, build it again, and compare the accounts and the data. They were captured in January 2027.

### License of the source

solana-program-library is licensed under the Apache License 2.0.

## License

Copyright © 2027 Ian Macalinao

Licensed under the Apache License, Version 2.0
