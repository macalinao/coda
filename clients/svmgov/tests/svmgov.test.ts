import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findGlobalConfigPda,
  findProposalIndexPda,
  findProposalPda,
  getCastVoteInstructionAsync,
  getCastVoteOverrideInstructionAsync,
  getGlobalConfigCodec,
  getModifyVoteInstructionAsync,
  getModifyVoteOverrideInstructionAsync,
  getProposalCodec,
  getProposalIndexCodec,
  getSupportCodec,
  getUpdateConfigInstructionAsync,
  getVoteCodec,
  getVoteOverrideCacheCodec,
  getVoteOverrideCodec,
  parseCastVoteInstruction,
  parseCastVoteOverrideInstruction,
  parseModifyVoteInstruction,
  parseModifyVoteOverrideInstruction,
  parseUpdateConfigInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("global config", async () => {
    await expectAccount(
      "globalConfig",
      getGlobalConfigCodec(),
      () => findGlobalConfigPda(),
      { hasStaleBytes: true },
    );
  });

  test("proposal", async () => {
    await expectAccount(
      "proposal",
      getProposalCodec(),
      ({ proposalSeed, voteAccountPubkey }) =>
        findProposalPda({
          seed: proposalSeed,
          splVoteAccount: voteAccountPubkey,
        }),
      { hasStaleBytes: true },
    );
  });

  test("proposal index", async () => {
    await expectAccount("proposalIndex", getProposalIndexCodec(), () =>
      findProposalIndexPda(),
    );
  });

  test("support", async () => {
    await expectAccount("support", getSupportCodec());
  });

  test("vote", async () => {
    await expectAccount("vote", getVoteCodec());
  });

  test("vote override", async () => {
    await expectAccount("voteOverride", getVoteOverrideCodec());
  });

  test("vote override cache", async () => {
    await expectAccount("voteOverrideCache", getVoteOverrideCacheCodec());
  });
});

describe("instructions", () => {
  test("cast vote", async () => {
    await expectInstruction(
      "castVote",
      parseCastVoteInstruction,
      getCastVoteInstructionAsync,
      { derived: ["vote", "voteOverrideCache"] },
    );
  });

  test("cast vote override", async () => {
    await expectInstruction(
      "castVoteOverride",
      parseCastVoteOverrideInstruction,
      getCastVoteOverrideInstructionAsync,
      { derived: ["validatorVote", "voteOverride", "voteOverrideCache"] },
    );
  });

  test("modify vote", async () => {
    await expectInstruction(
      "modifyVote",
      parseModifyVoteInstruction,
      getModifyVoteInstructionAsync,
      { derived: ["vote"] },
    );
  });

  test("modify vote override", async () => {
    await expectInstruction(
      "modifyVoteOverride",
      parseModifyVoteOverrideInstruction,
      getModifyVoteOverrideInstructionAsync,
      { derived: ["validatorVote", "voteOverride", "voteOverrideCache"] },
    );
  });

  test("update config", async () => {
    await expectInstruction(
      "updateConfig",
      parseUpdateConfigInstruction,
      getUpdateConfigInstructionAsync,
      { derived: ["globalConfig"] },
    );
  });
});
