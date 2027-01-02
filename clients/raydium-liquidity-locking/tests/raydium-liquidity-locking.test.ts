import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findLockedClmmPositionPda,
  findLockedCpLiquidityPda,
  getCollectClmmFeesAndRewardsInstructionAsync,
  getCollectCpFeesInstructionAsync,
  getLockCpLiquidityInstructionAsync,
  getLockedClmmPositionStateCodec,
  getLockedCpLiquidityStateCodec,
  parseCollectClmmFeesAndRewardsInstruction,
  parseCollectCpFeesInstruction,
  parseLockCpLiquidityInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("locked clmm position state", async () => {
    await expectAccount(
      "lockedClmmPositionState",
      getLockedClmmPositionStateCodec(),
      ({ feeNftMint }) => findLockedClmmPositionPda({ feeNftMint }),
    );
  });

  test("locked cp liquidity state", async () => {
    await expectAccount(
      "lockedCpLiquidityState",
      getLockedCpLiquidityStateCodec(),
      ({ feeNftMint }) => findLockedCpLiquidityPda({ feeNftMint }),
    );
  });
});

describe("instructions", () => {
  test("collect clmm fees and rewards", async () => {
    await expectInstruction(
      "collectClmmFeesAndRewards",
      parseCollectClmmFeesAndRewardsInstruction,
      getCollectClmmFeesAndRewardsInstructionAsync,
      { derived: ["authority"], remainingAccounts: 1 },
    );
  });

  test("collect cp fees", async () => {
    await expectInstruction(
      "collectCpFees",
      parseCollectCpFeesInstruction,
      getCollectCpFeesInstructionAsync,
      { derived: ["authority"] },
    );
  });

  test("lock cp liquidity", async () => {
    await expectInstruction(
      "lockCpLiquidity",
      parseLockCpLiquidityInstruction,
      getLockCpLiquidityInstructionAsync,
      { derived: ["authority", "lockedLiquidity"] },
    );
  });
});
