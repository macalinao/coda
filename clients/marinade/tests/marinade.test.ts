import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  getDepositInstructionAsync,
  getLiquidUnstakeInstructionAsync,
  getMergeStakesInstructionAsync,
  getOrderUnstakeInstruction,
  getPartialUnstakeInstructionAsync,
  getRemoveLiquidityInstructionAsync,
  getStakeReserveInstructionAsync,
  getStateCodec,
  getTicketAccountDataCodec,
  getUpdateActiveInstructionAsync,
  getUpdateDeactivatedInstructionAsync,
  getWithdrawStakeAccountInstructionAsync,
  parseDepositInstruction,
  parseLiquidUnstakeInstruction,
  parseMergeStakesInstruction,
  parseOrderUnstakeInstruction,
  parsePartialUnstakeInstruction,
  parseRemoveLiquidityInstruction,
  parseStakeReserveInstruction,
  parseUpdateActiveInstruction,
  parseUpdateDeactivatedInstruction,
  parseWithdrawStakeAccountInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("state", async () => {
    await expectAccount("state", getStateCodec());
  });

  test("ticket account data", async () => {
    await expectAccount("ticketAccountData", getTicketAccountDataCodec());
  });
});

describe("instructions", () => {
  test("deposit", async () => {
    await expectInstruction(
      "deposit",
      parseDepositInstruction,
      getDepositInstructionAsync,
      { derived: ["liqPoolSolLegPda", "reservePda", "msolMintAuthority"] },
    );
  });

  test("liquid unstake", async () => {
    await expectInstruction(
      "liquidUnstake",
      parseLiquidUnstakeInstruction,
      getLiquidUnstakeInstructionAsync,
      { derived: ["liqPoolSolLegPda"] },
    );
  });

  test("merge stakes", async () => {
    await expectInstruction(
      "mergeStakes",
      parseMergeStakesInstruction,
      getMergeStakesInstructionAsync,
      { derived: ["stakeDepositAuthority", "stakeWithdrawAuthority"] },
    );
  });

  test("order unstake", async () => {
    await expectInstruction(
      "orderUnstake",
      parseOrderUnstakeInstruction,
      getOrderUnstakeInstruction,
    );
  });

  test("partial unstake", async () => {
    await expectInstruction(
      "partialUnstake",
      parsePartialUnstakeInstruction,
      getPartialUnstakeInstructionAsync,
      { derived: ["stakeDepositAuthority", "reservePda"] },
    );
  });

  test("remove liquidity", async () => {
    await expectInstruction(
      "removeLiquidity",
      parseRemoveLiquidityInstruction,
      getRemoveLiquidityInstructionAsync,
      { derived: ["liqPoolSolLegPda"] },
    );
  });

  test("stake reserve", async () => {
    await expectInstruction(
      "stakeReserve",
      parseStakeReserveInstruction,
      getStakeReserveInstructionAsync,
      { derived: ["reservePda", "stakeDepositAuthority"] },
    );
  });

  test("update active", async () => {
    await expectInstruction(
      "updateActive",
      parseUpdateActiveInstruction,
      getUpdateActiveInstructionAsync,
      {
        derived: ["stakeWithdrawAuthority", "reservePda", "msolMintAuthority"],
      },
    );
  });

  test("update deactivated", async () => {
    await expectInstruction(
      "updateDeactivated",
      parseUpdateDeactivatedInstruction,
      getUpdateDeactivatedInstructionAsync,
      {
        derived: ["stakeWithdrawAuthority", "reservePda", "msolMintAuthority"],
      },
    );
  });

  test("withdraw stake account", async () => {
    await expectInstruction(
      "withdrawStakeAccount",
      parseWithdrawStakeAccountInstruction,
      getWithdrawStakeAccountInstructionAsync,
      { derived: ["stakeWithdrawAuthority", "stakeDepositAuthority"] },
    );
  });
});
