# @macalinao/codama-renderers-js-esm

## 0.9.0

### Minor Changes

- 7aa9de1: **Breaking:** `coda generate` now renders with `@codama/renderers-js` 2.8
  (from 2.4). Clients generated from now on need `@solana/kit` and
  `@solana/program-client-core` `^8.5.0`, and their API changes the same way the
  `@solana-programs/*` clients' API does. Instruction builders take
  `InstructionAccountInput` / `InstructionSignerInput` values. Builder type
  parameters capture input values instead of address strings. Public keys in
  `*Args` / `*Seeds` types are `Address | HasAddress`. Fetchers accept Kit
  clients. Program plugins take a `{ programAddress }` override. If your code
  depends on the generated API, update it after you regenerate.
  
  The ESM renderer declares the `programAddress` override of generated
  instruction builders as `... | undefined`. Without this, the program plugin
  that `@codama/renderers-js` 2.7+ emits fails to type-check under
  `exactOptionalPropertyTypes` (TS2379), because it forwards
  `instructionConfig?.programAddress ?? config.programAddress`. The new
  `allowUndefinedProgramAddress` export applies the same fix to code from other
  renderers.
  
  The `create-coda` template now declares `@solana/kit` /
  `@solana/program-client-core` `^8.5.0` peers and depends on
  `@macalinao/coda` `^0.8.0`.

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

## 0.8.2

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

## 0.8.1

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

## 0.8.0

### Minor Changes

- 965f183: Generated sources now import with explicit `.ts` extensions, so a client's
  `src/` runs directly under Node's native type stripping — Node resolves
  specifiers literally, and the previous `.js` specifiers pointed at files that
  only exist after a build. `rewriteRelativeImportExtensions` rewrites them back
  to `.js` when the package is compiled, so the published `dist/` (which is what
  the `exports` map serves) is unchanged in shape and still carries `.js`.
  
  Internally this is now `@codama/renderers-js`'s own `importExtension` option
  rather than hand-rolled post-processing. `ESM_DEPENDENCY_MAP` is deprecated as
  a result: it is no longer applied to the render and will be removed in the next
  major.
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

## 0.7.0

### Minor Changes

- 8222bd6: Generate only erasable TypeScript syntax, so clients compile under
  `erasableSyntaxOnly` and can be stripped rather than compiled.

  `enum` declarations — scalar IDL enums plus the program account and instruction
  enums — are now emitted as a `const` object paired with a union type of the same
  name, and the program plugin's angle-bracket assertion became an `as` assertion.
  The `const` objects keep the exact runtime shape of the enums they replace,
  reverse mapping included, so `getEnumEncoder`/`getEnumDecoder` and every
  `Enum.Variant` reference behave identically.

  Clients no longer opt out of `erasableSyntaxOnly`; the shared base config's
  setting now applies to generated code too.

  This mirrors the `erasableSyntax` option proposed upstream in
  [codama-idl/renderers-js#178](https://github.com/codama-idl/renderers-js/pull/178).
  Unlike upstream it is always on, since Coda is opinionated about emitting modern
  ESM/TypeScript.

### Patch Changes

- b00b5d6: Upgrade `@macalinao/tsconfig` to v4 and tighten type checking.

  The shared base config now enables `exactOptionalPropertyTypes`,
  `noImplicitReturns`, `noUncheckedSideEffectImports`, `erasableSyntaxOnly`,
  `moduleDetection: "force"`, and the `.ts` import-extension flags. Packages
  dropped their local copies of the import-extension flags now that the base
  supplies them.

  Published output is unchanged; these are compile-time checks only.

## 0.6.2

### Patch Changes

- f608019: Use `.ts` relative import extensions in hand-written package source.

  Package sources now import each other with `.ts` extensions, enabled by
  `allowImportingTsExtensions` and `rewriteRelativeImportExtensions`. TypeScript
  rewrites these to `.js` on emit, so published output is unchanged — `dist`
  still ships `.js` specifiers in both the JavaScript and declaration files.

  Generated clients are unaffected and continue to use `.js` extensions.

## 0.6.1

### Patch Changes

- dc55630: Update dependencies to their latest versions. Notably, this upgrades `@solana/kit` and `@solana/program-client-core` to v7, `codama` (and its `@codama/*` subpackages) to v1.9, and `typescript` to v7. The generated clients were regenerated with the updated Codama renderers, so downstream consumers should use `@solana/kit` v7. All installs respect the repository's 7-day minimum release age gate.

## 0.6.0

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

## 0.5.1

### Patch Changes

- d2bcecb: Migrate the toolchain from Biome + ESLint to the [oxc](https://oxc.rs) tooling (`oxlint` + `oxfmt`) with type-aware linting enabled. Source files were reformatted and some renderer modules renamed to kebab-case. No public API changes.
- 855858f: Migrate the package build from `tsc` to [tsdown](https://tsdown.dev). Builds now resolve the shared root `tsdown.config.ts` automatically and emit ESM with type declarations, sourcemaps, and declaration maps (unbundled, preserving source structure). No public API changes.

## 0.5.0

### Minor Changes

- 4592662: Update tooling and dependencies to latest.
  - **@solana/kit v6** (from v5): this is a breaking peer dependency bump for all generated clients. Consumers must upgrade to `@solana/kit@^6`.
  - **Codama renderers**: `@codama/renderers-js` v2 and `@codama/renderers-rust` v3. Generated clients now import shared helpers from `@solana/program-client-core` (declared as a peer dependency alongside `@solana/kit`) and expose a `<program>Program()` client plugin. The previous `shared/` output directory is no longer generated.
  - **Solana program clients**: `@solana-program/{system,token,token-2022,memo}` and `@solana/sysvars` bumped to their latest majors.
  - **Toolchain**: TypeScript 6, ESLint 10, Biome 2.4, Turbo 2.9, and other dev dependencies updated to latest. A 7-day `minimumReleaseAge` supply-chain gate is now configured in `bunfig.toml`.

  All clients have been regenerated against the updated toolchain.

### Patch Changes

- b0b616b: Switch releases to npm OIDC trusted publishing.

  Packages are now published without an `NPM_TOKEN`: the release workflow uses `id-token: write`, and `ci-publish.sh` packs each package with `bun pm pack` (resolving `catalog:`/`workspace:` protocols) and publishes the tarball with `npm publish`, which supports OIDC and generates provenance attestations. No change to published package contents.

## 0.4.5

### Patch Changes

- e3d8e0f: Regenerate all clients
- f199765: Update all dependencies

## 0.4.4

### Patch Changes

- 519b847: Update build script to use TypeScript cache

## 0.4.3

### Patch Changes

- 64f22ed: Update dependencies

## 0.4.2

### Patch Changes

- a5d0028: Fix references to bun types
- 95bbbdc: Make sure everything has @types/bun dev dependency

## 0.4.1

### Patch Changes

- 233d0ea: Update to latest dependencies

## 0.4.0

### Minor Changes

- 5750530: Update Codama to latest

## 0.3.0

### Minor Changes

- 05ba138: Update all dependencies

## 0.2.4

### Patch Changes

- 2d0ba5c: Dependency cleanup

## 0.2.3

### Patch Changes

- bb9d597: Update readmes
- 22dd624: Update docs and readmes
- a576929: docs

## 0.2.2

### Patch Changes

- b1da1c7: Update documentation

## 0.2.1

### Patch Changes

- 80235e4: Update README for copyright notices

## 0.2.0

### Minor Changes

- b06099b: Rename to Coda

## 0.1.1

### Patch Changes

- 4e5efaa: Clean up dependencies and peer dependencies
- 2cd4a4b: Move @types/bun into catalog

## 0.1.0

### Minor Changes

- 356a03c: Rename to Grill CLI
