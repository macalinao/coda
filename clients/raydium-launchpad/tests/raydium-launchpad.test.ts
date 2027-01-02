import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findGlobalConfigPda,
  findPlatformAllowConfigPda,
  findPlatformCurveRulePda,
  findPoolStatePda,
  findVestingRecordPda,
  getBuyExactInInstructionAsync,
  getClaimCreatorFeeInstructionAsync,
  getClaimPlatformFeeFromVaultInstructionAsync,
  getClaimVestedTokenInstructionAsync,
  getCreatePlatformAllowConfigInstructionAsync,
  getCreatePlatformConfigInstructionAsync,
  getCreatePlatformCurveRuleInstructionAsync,
  getCreatePlatformVestingAccountInstructionAsync,
  getGlobalConfigCodec,
  getInitializeV2InstructionAsync,
  getInitializeWithToken2022InstructionAsync,
  getPlatformAllowConfigCodec,
  getPlatformConfigCodec,
  getPlatformCurveRuleCodec,
  getPoolStateCodec,
  getSellExactInInstructionAsync,
  getUpdatePlatformConfigInstructionAsync,
  getUpdatePlatformCurveRuleInstructionAsync,
  getVestingRecordCodec,
  parseBuyExactInInstruction,
  parseClaimCreatorFeeInstruction,
  parseClaimPlatformFeeFromVaultInstruction,
  parseClaimVestedTokenInstruction,
  parseCreatePlatformAllowConfigInstruction,
  parseCreatePlatformConfigInstruction,
  parseCreatePlatformCurveRuleInstruction,
  parseCreatePlatformVestingAccountInstruction,
  parseInitializeV2Instruction,
  parseInitializeWithToken2022Instruction,
  parseSellExactInInstruction,
  parseUpdatePlatformConfigInstruction,
  parseUpdatePlatformCurveRuleInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("global config", async () => {
    await expectAccount(
      "globalConfig",
      getGlobalConfigCodec(),
      ({ quoteMint, curveType, index }) =>
        findGlobalConfigPda({ quoteTokenMint: quoteMint, curveType, index }),
    );
  });

  test("platform allow config", async () => {
    await expectAccount(
      "platformAllowConfig",
      getPlatformAllowConfigCodec(),
      ({ platformConfig, globalConfig }) =>
        findPlatformAllowConfigPda({ platformConfig, globalConfig }),
    );
  });

  test("platform config", async () => {
    await expectAccount("platformConfig", getPlatformConfigCodec());
  });

  test("platform curve rule", async () => {
    await expectAccount(
      "platformCurveRule",
      getPlatformCurveRuleCodec(),
      ({ platformConfig, globalConfig }) =>
        findPlatformCurveRulePda({ platformConfig, globalConfig }),
    );
  });

  test("pool state", async () => {
    await expectAccount(
      "poolState",
      getPoolStateCodec(),
      ({ baseMint, quoteMint }) => findPoolStatePda({ baseMint, quoteMint }),
    );
  });

  test("vesting record", async () => {
    await expectAccount(
      "vestingRecord",
      getVestingRecordCodec(),
      ({ pool, beneficiary }) =>
        findVestingRecordPda({ poolState: pool, beneficiary }),
    );
  });
});

describe("instructions", () => {
  test("buy exact in", async () => {
    await expectInstruction(
      "buyExactIn",
      parseBuyExactInInstruction,
      getBuyExactInInstructionAsync,
      { derived: ["authority", "eventAuthority"], remainingAccounts: 3 },
    );
  });

  test("claim creator fee", async () => {
    await expectInstruction(
      "claimCreatorFee",
      parseClaimCreatorFeeInstruction,
      getClaimCreatorFeeInstructionAsync,
      {
        derived: [
          "feeVaultAuthority",
          "creatorFeeVault",
          "recipientTokenAccount",
        ],
      },
    );
  });

  test("claim platform fee from vault", async () => {
    await expectInstruction(
      "claimPlatformFeeFromVault",
      parseClaimPlatformFeeFromVaultInstruction,
      getClaimPlatformFeeFromVaultInstructionAsync,
      {
        derived: [
          "feeVaultAuthority",
          "platformFeeVault",
          "recipientTokenAccount",
        ],
      },
    );
  });

  test("claim vested token", async () => {
    await expectInstruction(
      "claimVestedToken",
      parseClaimVestedTokenInstruction,
      getClaimVestedTokenInstructionAsync,
      { derived: ["authority", "vestingRecord", "baseVault", "userBaseToken"] },
    );
  });

  test("create platform allow config", async () => {
    await expectInstruction(
      "createPlatformAllowConfig",
      parseCreatePlatformAllowConfigInstruction,
      getCreatePlatformAllowConfigInstructionAsync,
      { derived: ["platformConfig", "platformAllowConfig"] },
    );
  });

  test("create platform config", async () => {
    await expectInstruction(
      "createPlatformConfig",
      parseCreatePlatformConfigInstruction,
      getCreatePlatformConfigInstructionAsync,
      { derived: ["platformConfig"] },
    );
  });

  test("create platform curve rule", async () => {
    await expectInstruction(
      "createPlatformCurveRule",
      parseCreatePlatformCurveRuleInstruction,
      getCreatePlatformCurveRuleInstructionAsync,
      { derived: ["platformCurveRule"] },
    );
  });

  test("create platform vesting account", async () => {
    await expectInstruction(
      "createPlatformVestingAccount",
      parseCreatePlatformVestingAccountInstruction,
      getCreatePlatformVestingAccountInstructionAsync,
      { derived: ["platformVestingRecord"] },
    );
  });

  test("initialize v2", async () => {
    await expectInstruction(
      "initializeV2",
      parseInitializeV2Instruction,
      getInitializeV2InstructionAsync,
      {
        derived: [
          "authority",
          "poolState",
          "baseVault",
          "quoteVault",
          "eventAuthority",
        ],
      },
    );
  });

  test("initialize with token 2022", async () => {
    await expectInstruction(
      "initializeWithToken2022",
      parseInitializeWithToken2022Instruction,
      getInitializeWithToken2022InstructionAsync,
      {
        derived: [
          "authority",
          "poolState",
          "baseVault",
          "quoteVault",
          "eventAuthority",
        ],
        remainingAccounts: 2,
        trailingBytes: 10,
      },
    );
  });

  test("sell exact in", async () => {
    await expectInstruction(
      "sellExactIn",
      parseSellExactInInstruction,
      getSellExactInInstructionAsync,
      { derived: ["authority", "eventAuthority"], remainingAccounts: 3 },
    );
  });

  test("update platform config", async () => {
    await expectInstruction(
      "updatePlatformConfig",
      parseUpdatePlatformConfigInstruction,
      getUpdatePlatformConfigInstructionAsync,
      { derived: ["platformConfig"] },
    );
  });

  test("update platform curve rule", async () => {
    await expectInstruction(
      "updatePlatformCurveRule",
      parseUpdatePlatformCurveRuleInstruction,
      getUpdatePlatformCurveRuleInstructionAsync,
      { derived: ["platformCurveRule"] },
    );
  });
});
