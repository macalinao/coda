# @macalinao/coda-visitors

## 0.4.3

### Patch Changes

- 119a09f: Update dependencies to their latest versions that are at least 7 days old.
  
  - **Codama**: `codama` `^1.11.1`, `@codama/nodes-from-anchor` `^1.5.7`,
    `@codama/renderers-core` `^1.4.2`, `@codama/renderers-js` `^2.9.1`, and
    `@codama/renderers-rust` `^3.2.1`. Enums whose variants have custom
    discriminators now encode those values instead of numbering the variants from
    zero. The clients in this repository are generated without any change.
  - **Solana**: `@solana-program/token` `^0.19.0`, `@solana-program/token-2022`
    `^0.21.0`, and `@solana/sysvars` `^8.7.0`.
  - **CLI**: `glob` `^15.0.15`, `commander` `^15.1.0`, and `ws` `^8.23.4`, which
    fixes four denial-of-service vulnerabilities.
  - **`create-coda`**: new projects use TypeScript `^7.1.2`, oxlint `1.100.0`, and
    oxlint-tsgolint `7.1.2000`.

## 0.4.2

### Patch Changes

- 5e2330f: Update dependencies to their latest release-age-eligible versions.
  
  - **`@macalinao/coda-visitors` moves to `@solana-program/memo` `^0.16.0`,
    `@solana-program/system` `^0.16.0`, `@solana-program/token` `^0.18.0`,
    `@solana-program/token-2022` `^0.20.0` and `@solana/sysvars` `^8.5.0`.**
    The memo package now exports the new v4 Memo program as
    `MEMO_PROGRAM_ADDRESS`; `MEMO_PROGRAM_VALUE_NODE` keeps pointing at the v3
    program (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`) so generated clients
    are unchanged.
  - **`@solana/kit` and `@solana/program-client-core` move to `^8.5.0`** in the
    workspace catalog. The published peer ranges
    (`^6.10.0 || ^7.0.0 || ^8.0.0`) are unchanged.
  - **`@macalinao/codama-renderers-js-esm` holds `@codama/renderers-js` at
    `~2.4.0`.** Later releases change the generated client API and emit code that
    does not type-check under `exactOptionalPropertyTypes`.
  - **The scaffolded project from `create-coda` now pins `@macalinao/coda` at
    `^0.7.1`** and oxlint `1.90.0` / oxlint-tsgolint `7.0.2005`.
  - Build toolchain: tsdown `0.23.1`, turbo `2.11.10`, size-limit `14.3.0`,
    oxlint `1.90.0`, oxfmt `0.75.0`. `coda generate` output is byte-identical.

## 0.4.1

### Patch Changes

- 9162594: Update dependencies to their latest release-age-eligible versions.
  
  - **`@solana/kit` and `@solana/program-client-core` move to `^8.3.0`** in the
    workspace catalog. The published peer ranges
    (`^6.10.0 || ^7.0.0 || ^8.0.0`) are unchanged, so consumers are not forced to
    upgrade.
  - **`@solana-program/token-2022` moves to `^0.17.0`** in `@macalinao/coda-visitors`.
  - **The scaffolded project from `create-coda` now pins `@macalinao/coda` at
    `^0.7.0`** instead of the long-stale `^0.4.10`.
  - Build toolchain: TypeScript `7.0.2`, tsdown `0.23.0`, turbo `2.10.13`. No
    source changes were required, and `coda generate` output is byte-identical.

## 0.4.0

### Minor Changes

- 068c8a9: Update dependencies to latest, most notably `@solana/kit` 8 and Codama 1.10.
  
  - **`@solana/kit` and `@solana/program-client-core` move to `^8.2.0`.** Both are
    peer dependencies of every generated client, so consumers should upgrade
    alongside this release.
  - **Generated PDA finders now receive the instruction's `programAddress`.**
    `@codama/renderers-js` 2.4.0 threads the resolved program address into
    `find<Name>Pda(...)` calls when resolving default accounts, so PDAs on clients
    rendered for a non-default program address now derive correctly.
  - **Codama 1.10 omits empty arrays** on `rootNode`, `programNode`,
    `instructionNode`, `pdaNode` and the type nodes rather than emitting `[]`.
    The visitors and the Markdown renderer now treat those fields as optional, so
    IDLs with no accounts, arguments, seeds, fields or variants no longer crash
    code generation.

## 0.3.3

### Patch Changes

- b00b5d6: Upgrade `@macalinao/tsconfig` to v4 and tighten type checking.

  The shared base config now enables `exactOptionalPropertyTypes`,
  `noImplicitReturns`, `noUncheckedSideEffectImports`, `erasableSyntaxOnly`,
  `moduleDetection: "force"`, and the `.ts` import-extension flags. Packages
  dropped their local copies of the import-extension flags now that the base
  supplies them.

  Published output is unchanged; these are compile-time checks only.

## 0.3.2

### Patch Changes

- f608019: Use `.ts` relative import extensions in hand-written package source.

  Package sources now import each other with `.ts` extensions, enabled by
  `allowImportingTsExtensions` and `rewriteRelativeImportExtensions`. TypeScript
  rewrites these to `.js` on emit, so published output is unchanged — `dist`
  still ships `.js` specifiers in both the JavaScript and declaration files.

  Generated clients are unaffected and continue to use `.js` extensions.

## 0.3.1

### Patch Changes

- dc55630: Update dependencies to their latest versions. Notably, this upgrades `@solana/kit` and `@solana/program-client-core` to v7, `codama` (and its `@codama/*` subpackages) to v1.9, and `typescript` to v7. The generated clients were regenerated with the updated Codama renderers, so downstream consumers should use `@solana/kit` v7. All installs respect the repository's 7-day minimum release age gate.

## 0.3.0

### Minor Changes

- a8a5159: Add documentation tooling for generated clients:

  - `@macalinao/coda-visitors` now exports `setStructFieldDocsVisitor`, which
    injects docs onto individual struct fields (account data fields and the
    fields of instruction-argument structs) — something the built-in
    `updateInstructionsVisitor` / `updateDefinedTypesVisitor` cannot reach.
  - `@macalinao/codama-renderers-js-esm` now emits instruction-level `docs` as
    JSDoc blocks above the generated `get<Name>Instruction` /
    `get<Name>InstructionAsync` builder functions. The upstream
    `@codama/renderers-js` templates dropped these.

## 0.2.1

### Patch Changes

- d2bcecb: Migrate the toolchain from Biome + ESLint to the [oxc](https://oxc.rs) tooling (`oxlint` + `oxfmt`) with type-aware linting enabled. Source files were reformatted and some renderer modules renamed to kebab-case. No public API changes.
- 855858f: Migrate the package build from `tsc` to [tsdown](https://tsdown.dev). Builds now resolve the shared root `tsdown.config.ts` automatically and emit ESM with type declarations, sourcemaps, and declaration maps (unbundled, preserving source structure). No public API changes.

## 0.2.0

### Minor Changes

- 91adfbb: Restore event codec generation.

  `@codama/nodes-from-anchor` v1.5 now parses Anchor events into dedicated event nodes (excluded from defined types), and `@codama/renderers-js` v2 no longer renders events at all. As a result, event codecs stopped being generated after the toolchain bump.

  A new `eventsToDefinedTypesVisitor()` (exported from `@macalinao/coda-visitors`) lifts each program's events back into its defined types so the JS renderer emits a struct codec per event again. It is applied automatically by the `coda` CLI pipeline. Affected clients have been regenerated and their event types restored.

- 4592662: Update tooling and dependencies to latest.
  - **@solana/kit v6** (from v5): this is a breaking peer dependency bump for all generated clients. Consumers must upgrade to `@solana/kit@^6`.
  - **Codama renderers**: `@codama/renderers-js` v2 and `@codama/renderers-rust` v3. Generated clients now import shared helpers from `@solana/program-client-core` (declared as a peer dependency alongside `@solana/kit`) and expose a `<program>Program()` client plugin. The previous `shared/` output directory is no longer generated.
  - **Solana program clients**: `@solana-program/{system,token,token-2022,memo}` and `@solana/sysvars` bumped to their latest majors.
  - **Toolchain**: TypeScript 6, ESLint 10, Biome 2.4, Turbo 2.9, and other dev dependencies updated to latest. A 7-day `minimumReleaseAge` supply-chain gate is now configured in `bunfig.toml`.

  All clients have been regenerated against the updated toolchain.

### Patch Changes

- b0b616b: Switch releases to npm OIDC trusted publishing.

  Packages are now published without an `NPM_TOKEN`: the release workflow uses `id-token: write`, and `ci-publish.sh` packs each package with `bun pm pack` (resolving `catalog:`/`workspace:` protocols) and publishes the tarball with `npm publish`, which supports OIDC and generates provenance attestations. No change to published package contents.

## 0.1.9

### Patch Changes

- e3d8e0f: Regenerate all clients
- f199765: Update all dependencies

## 0.1.8

### Patch Changes

- 519b847: Update build script to use TypeScript cache

## 0.1.7

### Patch Changes

- cd86950: Adds more account defaults

## 0.1.6

### Patch Changes

- 64f22ed: Update dependencies

## 0.1.5

### Patch Changes

- e0a4709: Update ATA refs

## 0.1.4

### Patch Changes

- a5d0028: Fix references to bun types
- 95bbbdc: Make sure everything has @types/bun dev dependency

## 0.1.3

### Patch Changes

- 2b7c11f: Add default instruction account values for many programs

## 0.1.2

### Patch Changes

- 9bddb41: Add more defaults to Quarry client

## 0.1.1

### Patch Changes

- 499a750: Adds coda-visitors package and clients-voter-stake-registry
