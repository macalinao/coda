# @macalinao/create-coda

## 0.7.0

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

## 0.6.2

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

## 0.6.1

### Patch Changes

- 4ea13cf: Bump the scaffolded project's linter pins to oxlint 1.82.0 and oxlint-tsgolint 7.0.2001, matching the toolchain the Coda monorepo now uses.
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

## 0.6.0

### Minor Changes

- 0db9756: The `@solana/kit` and `@solana/program-client-core` peer dependencies now
  declare the major versions they actually support — `^6.10.0 || ^7.0.0 ||
  ^8.0.0` — instead of `*`.
  
  `*` accepted any version, so a project on a `@solana/kit` too old to satisfy
  the generated code installed cleanly and then failed at type-check or runtime
  with a missing export. The range above is verified: every client's sources
  type-check against 6.10.0, 7.x and 8.x, and 6.9.0 is excluded because it
  predates the `ExtendedClient` type the generated program clients import.
  
  Consumers already on a supported version are unaffected. Anyone below 6.10.0
  will now see a peer-dependency warning at install time rather than a type
  error later.

## 0.5.0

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

- 0efb34f: Scaffolded projects now pin `oxlint` 1.80.0 (up from 1.73.0), matching the version
  the Coda monorepo lints with.

## 0.4.3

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

## 0.4.2

### Patch Changes

- f608019: Use `.ts` relative import extensions in hand-written package source.

  Package sources now import each other with `.ts` extensions, enabled by
  `allowImportingTsExtensions` and `rewriteRelativeImportExtensions`. TypeScript
  rewrites these to `.js` on emit, so published output is unchanged — `dist`
  still ships `.js` specifiers in both the JavaScript and declaration files.

  Generated clients are unaffected and continue to use `.js` extensions.

## 0.4.1

### Patch Changes

- dc55630: Update dependencies to their latest versions. Notably, this upgrades `@solana/kit` and `@solana/program-client-core` to v7, `codama` (and its `@codama/*` subpackages) to v1.9, and `typescript` to v7. The generated clients were regenerated with the updated Codama renderers, so downstream consumers should use `@solana/kit` v7. All installs respect the repository's 7-day minimum release age gate.

## 0.4.0

### Minor Changes

- 69f133b: Support `coda.config.ts` configuration files loaded natively by Node.js.

  Coda now looks for `coda.config.ts` by default and imports it directly using
  Node's native TypeScript support (type stripping), so no build step or loader is
  required. Existing `coda.config.mjs`/`.js` files continue to work as a fallback.
  `coda init` and `create-coda` now scaffold a `coda.config.ts` using
  `defineConfig` for full type safety.

## 0.3.0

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

## 0.2.6

### Patch Changes

- e3d8e0f: Regenerate all clients
- f199765: Update all dependencies

## 0.2.5

### Patch Changes

- 519b847: Update build script to use TypeScript cache

## 0.2.4

### Patch Changes

- 778f6ec: Update deps

## 0.2.3

### Patch Changes

- 95bbbdc: Make sure everything has @types/bun dev dependency

## 0.2.2

### Patch Changes

- c688299: Version bumps
- ddbbb20: Use ^ for workspace versions

## 0.2.1

### Patch Changes

- 233d0ea: Update to latest dependencies

## 0.2.0

### Minor Changes

- 05ba138: Update all dependencies

## 0.1.1

### Patch Changes

- 44307ce: Dependency updates

## 0.1.0

### Minor Changes

- f6ca7e7: Add create-coda package

### Patch Changes

- 74221c5: Docs
