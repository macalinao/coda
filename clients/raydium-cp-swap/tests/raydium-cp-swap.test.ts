import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findAmmConfigPda,
  findCreatorFeeSharePda,
  findObservationStatePda,
  findPermissionPda,
  findSupportMintAssociatedPda,
  getAmmConfigCodec,
  getCollectCreatorFeeInstructionAsync,
  getCollectFundFeeInstructionAsync,
  getCreatorFeeShareCodec,
  getObservationStateCodec,
  getPermissionCodec,
  getPoolStateCodec,
  getSupportMintAssociatedCodec,
  getSwapBaseInputInstructionAsync,
  getSwapBaseOutputInstructionAsync,
  getWithdrawInstructionAsync,
  parseCollectCreatorFeeInstruction,
  parseCollectFundFeeInstruction,
  parseSwapBaseInputInstruction,
  parseSwapBaseOutputInstruction,
  parseWithdrawInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("amm config", async () => {
    await expectAccount("ammConfig", getAmmConfigCodec(), ({ index }) =>
      findAmmConfigPda({ index }),
    );
  });

  test("creator fee share", async () => {
    await expectAccount(
      "creatorFeeShare",
      getCreatorFeeShareCodec(),
      ({ creator, ammConfig }) =>
        findCreatorFeeSharePda({ creator, ammConfig }),
    );
  });

  test("observation state", async () => {
    await expectAccount(
      "observationState",
      getObservationStateCodec(),
      ({ poolId }) => findObservationStatePda({ poolState: poolId }),
    );
  });

  test("permission", async () => {
    await expectAccount("permission", getPermissionCodec(), ({ authority }) =>
      findPermissionPda({ permissionAuthority: authority }),
    );
  });

  test("pool state", async () => {
    await expectAccount("poolState", getPoolStateCodec());
  });

  test("support mint associated", async () => {
    await expectAccount(
      "supportMintAssociated",
      getSupportMintAssociatedCodec(),
      ({ mint }) => findSupportMintAssociatedPda({ tokenMint: mint }),
    );
  });
});

describe("instructions", () => {
  test("collect creator fee", async () => {
    await expectInstruction(
      "collectCreatorFee",
      parseCollectCreatorFeeInstruction,
      getCollectCreatorFeeInstructionAsync,
      {
        derived: [
          "authority",
          "creatorToken0",
          "creatorToken1",
          "creatorFeeShare",
        ],
      },
    );
  });

  test("collect fund fee", async () => {
    await expectInstruction(
      "collectFundFee",
      parseCollectFundFeeInstruction,
      getCollectFundFeeInstructionAsync,
      { derived: ["authority"] },
    );
  });

  test("swap base input", async () => {
    await expectInstruction(
      "swapBaseInput",
      parseSwapBaseInputInstruction,
      getSwapBaseInputInstructionAsync,
      { derived: ["authority", "observationState"] },
    );
  });

  test("swap base output", async () => {
    await expectInstruction(
      "swapBaseOutput",
      parseSwapBaseOutputInstruction,
      getSwapBaseOutputInstructionAsync,
      { derived: ["authority", "observationState"] },
    );
  });

  test("withdraw", async () => {
    await expectInstruction(
      "withdraw",
      parseWithdrawInstruction,
      getWithdrawInstructionAsync,
      { derived: ["authority", "lpMint"] },
    );
  });
});
