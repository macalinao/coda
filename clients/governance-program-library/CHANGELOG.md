# @solana-programs/governance-program-library

## 0.1.0

### Minor Changes

- 1c90ed4: Add a generated TypeScript client for the voter-weight plugins of SPL Governance
  used by Realms: nft-voter, core-voter, realm-voter, token-haver, token-voter,
  quadratic, bonk-plugin, and the Civic gateway plugin.
  
  Every account, instruction, type, and PDA is prefixed with the name of its
  program (`getNftVoterCastNftVoteInstruction`, `fetchQuadraticRegistrar`,
  `findTokenVoterVoterPda`), because the plugins share most of their names. The
  client also includes the vote records and errors which the IDLs of the plugins
  lack.
