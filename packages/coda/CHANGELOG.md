# @macalinao/grill-cli

## 0.8.0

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
- Updated dependencies [119a09f]
- Updated dependencies [7aa9de1]
  - @macalinao/coda-visitors@0.4.3
  - @macalinao/codama-nodes-from-anchor-x@0.3.3
  - @macalinao/codama-rename-visitor@0.5.3
  - @macalinao/codama-renderers-js-esm@0.9.0
  - @macalinao/codama-renderers-markdown@0.6.3

## 0.7.2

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
- Updated dependencies [5e2330f]
  - @macalinao/codama-nodes-from-anchor-x@0.3.2
  - @macalinao/codama-rename-visitor@0.5.2
  - @macalinao/codama-renderers-js-esm@0.8.2
  - @macalinao/codama-renderers-markdown@0.6.2
  - @macalinao/coda-visitors@0.4.2

## 0.7.1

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
- Updated dependencies [9162594]
  - @macalinao/codama-nodes-from-anchor-x@0.3.1
  - @macalinao/codama-rename-visitor@0.5.1
  - @macalinao/codama-renderers-js-esm@0.8.1
  - @macalinao/codama-renderers-markdown@0.6.1
  - @macalinao/coda-visitors@0.4.1

## 0.7.0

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

### Patch Changes

- Updated dependencies [965f183]
- Updated dependencies [068c8a9]
  - @macalinao/codama-renderers-js-esm@0.8.0
  - @macalinao/codama-nodes-from-anchor-x@0.3.0
  - @macalinao/codama-rename-visitor@0.5.0
  - @macalinao/codama-renderers-markdown@0.6.0
  - @macalinao/coda-visitors@0.4.0

## 0.6.5

### Patch Changes

- b00b5d6: Upgrade `@macalinao/tsconfig` to v4 and tighten type checking.

  The shared base config now enables `exactOptionalPropertyTypes`,
  `noImplicitReturns`, `noUncheckedSideEffectImports`, `erasableSyntaxOnly`,
  `moduleDetection: "force"`, and the `.ts` import-extension flags. Packages
  dropped their local copies of the import-extension flags now that the base
  supplies them.

  Published output is unchanged; these are compile-time checks only.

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

- Updated dependencies [b00b5d6]
- Updated dependencies [8222bd6]
  - @macalinao/codama-nodes-from-anchor-x@0.2.4
  - @macalinao/codama-renderers-markdown@0.5.4
  - @macalinao/codama-renderers-js-esm@0.7.0
  - @macalinao/codama-rename-visitor@0.4.4
  - @macalinao/coda-visitors@0.3.3

## 0.6.4

### Patch Changes

- f608019: Use `.ts` relative import extensions in hand-written package source.

  Package sources now import each other with `.ts` extensions, enabled by
  `allowImportingTsExtensions` and `rewriteRelativeImportExtensions`. TypeScript
  rewrites these to `.js` on emit, so published output is unchanged — `dist`
  still ships `.js` specifiers in both the JavaScript and declaration files.

  Generated clients are unaffected and continue to use `.js` extensions.

- Updated dependencies [f608019]
  - @macalinao/codama-nodes-from-anchor-x@0.2.3
  - @macalinao/codama-renderers-markdown@0.5.3
  - @macalinao/codama-renderers-js-esm@0.6.2
  - @macalinao/codama-rename-visitor@0.4.3
  - @macalinao/coda-visitors@0.3.2

## 0.6.3

### Patch Changes

- dc55630: Update dependencies to their latest versions. Notably, this upgrades `@solana/kit` and `@solana/program-client-core` to v7, `codama` (and its `@codama/*` subpackages) to v1.9, and `typescript` to v7. The generated clients were regenerated with the updated Codama renderers, so downstream consumers should use `@solana/kit` v7. All installs respect the repository's 7-day minimum release age gate.
- Updated dependencies [dc55630]
  - @macalinao/codama-nodes-from-anchor-x@0.2.2
  - @macalinao/codama-rename-visitor@0.4.2
  - @macalinao/codama-renderers-js-esm@0.6.1
  - @macalinao/codama-renderers-markdown@0.5.2
  - @macalinao/coda-visitors@0.3.1

## 0.6.2

### Patch Changes

- Updated dependencies [a8a5159]
  - @macalinao/codama-renderers-js-esm@0.6.0
  - @macalinao/coda-visitors@0.3.0

## 0.6.1

### Patch Changes

- d2bcecb: Migrate the toolchain from Biome + ESLint to the [oxc](https://oxc.rs) tooling (`oxlint` + `oxfmt`) with type-aware linting enabled. Source files were reformatted and some renderer modules renamed to kebab-case. No public API changes.
- Updated dependencies [d2bcecb]
- Updated dependencies [855858f]
  - @macalinao/codama-nodes-from-anchor-x@0.2.1
  - @macalinao/codama-renderers-js-esm@0.5.1
  - @macalinao/codama-renderers-markdown@0.5.1
  - @macalinao/coda-visitors@0.2.1

## 0.6.0

### Minor Changes

- 69f133b: Support `coda.config.ts` configuration files loaded natively by Node.js.

  Coda now looks for `coda.config.ts` by default and imports it directly using
  Node's native TypeScript support (type stripping), so no build step or loader is
  required. Existing `coda.config.mjs`/`.js` files continue to work as a fallback.
  `coda init` and `create-coda` now scaffold a `coda.config.ts` using
  `defineConfig` for full type safety.

### Patch Changes

- Updated dependencies [e3762dc]
  - @macalinao/codama-rename-visitor@0.4.1

## 0.5.0

### Minor Changes

- 4592662: Update tooling and dependencies to latest.
  - **@solana/kit v6** (from v5): this is a breaking peer dependency bump for all generated clients. Consumers must upgrade to `@solana/kit@^6`.
  - **Codama renderers**: `@codama/renderers-js` v2 and `@codama/renderers-rust` v3. Generated clients now import shared helpers from `@solana/program-client-core` (declared as a peer dependency alongside `@solana/kit`) and expose a `<program>Program()` client plugin. The previous `shared/` output directory is no longer generated.
  - **Solana program clients**: `@solana-program/{system,token,token-2022,memo}` and `@solana/sysvars` bumped to their latest majors.
  - **Toolchain**: TypeScript 6, ESLint 10, Biome 2.4, Turbo 2.9, and other dev dependencies updated to latest. A 7-day `minimumReleaseAge` supply-chain gate is now configured in `bunfig.toml`.

  All clients have been regenerated against the updated toolchain.

### Patch Changes

- a3096dc: `coda generate` now scaffolds a `src/index.ts` barrel re-exporting the generated client when one is missing. Previously only the `generated/` directory was emitted, so a package whose entry point compiles from `src/index.ts` would build with no errors yet produce no entry file, publishing a broken package that resolves to nothing. Existing entry files are never overwritten.
- b0b616b: Switch releases to npm OIDC trusted publishing.

  Packages are now published without an `NPM_TOKEN`: the release workflow uses `id-token: write`, and `ci-publish.sh` packs each package with `bun pm pack` (resolving `catalog:`/`workspace:` protocols) and publishes the tarball with `npm publish`, which supports OIDC and generates provenance attestations. No change to published package contents.

- 91adfbb: Restore event codec generation.

  `@codama/nodes-from-anchor` v1.5 now parses Anchor events into dedicated event nodes (excluded from defined types), and `@codama/renderers-js` v2 no longer renders events at all. As a result, event codecs stopped being generated after the toolchain bump.

  A new `eventsToDefinedTypesVisitor()` (exported from `@macalinao/coda-visitors`) lifts each program's events back into its defined types so the JS renderer emits a struct codec per event again. It is applied automatically by the `coda` CLI pipeline. Affected clients have been regenerated and their event types restored.

- Updated dependencies [b0b616b]
- Updated dependencies [91adfbb]
- Updated dependencies [4592662]
  - @macalinao/codama-nodes-from-anchor-x@0.2.0
  - @macalinao/codama-rename-visitor@0.4.0
  - @macalinao/codama-renderers-js-esm@0.5.0
  - @macalinao/codama-renderers-markdown@0.5.0
  - @macalinao/coda-visitors@0.2.0

## 0.4.10

### Patch Changes

- e3d8e0f: Regenerate all clients
- f199765: Update all dependencies
- Updated dependencies [e3d8e0f]
- Updated dependencies [f199765]
  - @macalinao/codama-nodes-from-anchor-x@0.1.3
  - @macalinao/codama-renderers-markdown@0.4.3
  - @macalinao/codama-renderers-js-esm@0.4.5
  - @macalinao/codama-rename-visitor@0.3.3
  - @macalinao/coda-visitors@0.1.9

## 0.4.9

### Patch Changes

- 519b847: Update build script to use TypeScript cache
- Updated dependencies [519b847]
  - @macalinao/codama-nodes-from-anchor-x@0.1.2
  - @macalinao/codama-renderers-markdown@0.4.2
  - @macalinao/codama-renderers-js-esm@0.4.4
  - @macalinao/codama-rename-visitor@0.3.2
  - @macalinao/coda-visitors@0.1.8

## 0.4.8

### Patch Changes

- 9d147c5: Fix bug where ATA program had the wrong default value

## 0.4.7

### Patch Changes

- 778f6ec: Update deps

## 0.4.6

### Patch Changes

- cd86950: Adds more account defaults
- Updated dependencies [cd86950]
  - @macalinao/coda-visitors@0.1.7

## 0.4.5

### Patch Changes

- 43b1550: Update docs

## 0.4.4

### Patch Changes

- 2b7c11f: Add default instruction account values for many programs
- Updated dependencies [2b7c11f]
  - @macalinao/coda-visitors@0.1.3

## 0.4.3

### Patch Changes

- c688299: Version bumps
- ddbbb20: Use ^ for workspace versions

## 0.4.2

### Patch Changes

- Updated dependencies [9bddb41]
  - @macalinao/coda-visitors@0.1.2

## 0.4.1

### Patch Changes

- 499a750: Adds coda-visitors package and clients-voter-stake-registry
- 233d0ea: Update to latest dependencies
- Updated dependencies [499a750]
- Updated dependencies [233d0ea]
  - @macalinao/coda-visitors@0.1.1
  - @macalinao/codama-renderers-js-esm@0.4.1

## 0.4.0

### Minor Changes

- 5750530: Update Codama to latest

### Patch Changes

- Updated dependencies [5750530]
  - @macalinao/codama-renderers-markdown@0.4.0
  - @macalinao/codama-renderers-js-esm@0.4.0

## 0.3.0

### Minor Changes

- 05ba138: Update all dependencies

### Patch Changes

- Updated dependencies [05ba138]
  - @macalinao/codama-nodes-from-anchor-x@0.1.0
  - @macalinao/codama-renderers-markdown@0.3.0
  - @macalinao/codama-renderers-js-esm@0.3.0
  - @macalinao/codama-rename-visitor@0.3.0

## 0.2.9

### Patch Changes

- 44307ce: Dependency updates
- Updated dependencies [44307ce]
  - @macalinao/codama-nodes-from-anchor-x@0.0.6
  - @macalinao/codama-renderers-markdown@0.2.3
  - @macalinao/codama-rename-visitor@0.2.3

## 0.2.8

### Patch Changes

- 0f83101: Add coda idl command for printing the underlying codama IDL

## 0.2.7

### Patch Changes

- 2de0764: Support generation of Rust clients

## 0.2.6

### Patch Changes

- 2d0ba5c: Dependency cleanup
- Updated dependencies [2d0ba5c]
  - @macalinao/codama-nodes-from-anchor-x@0.0.5
  - @macalinao/codama-renderers-markdown@0.2.2
  - @macalinao/codama-renderers-js-esm@0.2.4
  - @macalinao/codama-rename-visitor@0.2.2

## 0.2.5

### Patch Changes

- @macalinao/codama-nodes-from-anchor-x@0.0.4

## 0.2.4

### Patch Changes

- a576929: docs
- Updated dependencies [bb9d597]
- Updated dependencies [22dd624]
- Updated dependencies [a576929]
  - @macalinao/codama-nodes-from-anchor-x@0.0.3
  - @macalinao/codama-renderers-markdown@0.2.1
  - @macalinao/codama-renderers-js-esm@0.2.3
  - @macalinao/codama-rename-visitor@0.2.1

## 0.2.3

### Patch Changes

- b1da1c7: Update documentation
- Updated dependencies [dff409a]
- Updated dependencies [b1da1c7]
- Updated dependencies [9d59913]
  - @macalinao/codama-renderers-markdown@0.2.0
  - @macalinao/codama-nodes-from-anchor-x@0.0.2
  - @macalinao/codama-renderers-js-esm@0.2.2
  - @macalinao/codama-rename-visitor@0.2.0

## 0.2.2

### Patch Changes

- f7a50ca: Add codama-renderers-markdown
- Updated dependencies [f7a50ca]
  - @macalinao/codama-renderers-markdown@0.1.1

## 0.2.1

### Patch Changes

- 205f0d8: Add documentation site
- 80235e4: Update README for copyright notices
- 5d0f4f1: Update all dependencies
- Updated dependencies [80235e4]
  - @macalinao/codama-renderers-js-esm@0.2.1

## 0.2.0

### Minor Changes

- b06099b: Rename to Coda

### Patch Changes

- Updated dependencies [b06099b]
  - @macalinao/codama-renderers-js-esm@0.2.0

## 0.1.2

### Patch Changes

- 4e5efaa: Clean up dependencies and peer dependencies
- 2cd4a4b: Move @types/bun into catalog
- Updated dependencies [4e5efaa]
- Updated dependencies [2cd4a4b]
  - @macalinao/codama-renderers-js-esm@0.1.1

## 0.1.1

### Patch Changes

- 0d09839: Regenerate token metadata client
- 97ba1ec: Pass in Anchor IDL to visitors array

## 0.1.0

### Minor Changes

- 356a03c: Rename to Grill CLI

### Patch Changes

- Updated dependencies [356a03c]
  - @macalinao/codama-renderers-js-esm@0.1.0
