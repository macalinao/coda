import { describe, expect, test } from "bun:test";
import { address } from "@solana/kit";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findMarketMetadataPda,
  getLendingMarketCodec,
  getLiquidateObligationAndRedeemReserveCollateralInstructionAsync,
  getMarketMetadataCodec,
  getObligationCodec,
  getObligationPositions,
  getRedeemFeesInstructionAsync,
  getRefreshObligationInstruction,
  getRefreshReserveInstruction,
  getRepayObligationLiquidityInstruction,
  getReserveCodec,
  getWithdrawObligationCollateralAndRedeemReserveCollateralInstructionAsync,
  parseLiquidateObligationAndRedeemReserveCollateralInstruction,
  parseRedeemFeesInstruction,
  parseRefreshObligationInstruction,
  parseRefreshReserveInstruction,
  parseRepayObligationLiquidityInstruction,
  parseWithdrawObligationCollateralAndRedeemReserveCollateralInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { addressOf, expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("lending market", async () => {
    await expectAccount("lendingMarket", getLendingMarketCodec());
  });

  test("market metadata", async () => {
    await expectAccount("marketMetadata", getMarketMetadataCodec());
  });

  test("obligation", async () => {
    await expectAccount("obligation", getObligationCodec());
  });

  test("reserve", async () => {
    await expectAccount("reserve", getReserveCodec());
  });
});

describe("instructions", () => {
  test("liquidate obligation and redeem reserve collateral", async () => {
    await expectInstruction(
      "liquidateObligationAndRedeemReserveCollateral",
      parseLiquidateObligationAndRedeemReserveCollateralInstruction,
      getLiquidateObligationAndRedeemReserveCollateralInstructionAsync,
      { derived: ["lendingMarketAuthority"] },
    );
  });

  test("redeem fees", async () => {
    await expectInstruction(
      "redeemFees",
      parseRedeemFeesInstruction,
      getRedeemFeesInstructionAsync,
      { derived: ["lendingMarketAuthority"] },
    );
  });

  test("refresh obligation", async () => {
    await expectInstruction(
      "refreshObligation",
      parseRefreshObligationInstruction,
      getRefreshObligationInstruction,
      { remainingAccounts: 2 },
    );
  });

  test("refresh reserve", async () => {
    await expectInstruction(
      "refreshReserve",
      parseRefreshReserveInstruction,
      getRefreshReserveInstruction,
    );
  });

  test("repay obligation liquidity", async () => {
    await expectInstruction(
      "repayObligationLiquidity",
      parseRepayObligationLiquidityInstruction,
      getRepayObligationLiquidityInstruction,
    );
  });

  test("withdraw obligation collateral and redeem reserve collateral", async () => {
    await expectInstruction(
      "withdrawObligationCollateralAndRedeemReserveCollateral",
      parseWithdrawObligationCollateralAndRedeemReserveCollateralInstruction,
      getWithdrawObligationCollateralAndRedeemReserveCollateralInstructionAsync,
      { derived: ["lendingMarketAuthority"], remainingAccounts: 2 },
    );
  });
});

test("positions of an obligation", async () => {
  const obligation = await expectAccount("obligation", getObligationCodec());
  const { deposits, borrows } = getObligationPositions(obligation);
  expect(deposits).toHaveLength(2);
  expect(borrows).toHaveLength(1);
  const total = (values: bigint[]) =>
    values.reduce((sum, value) => sum + value, 0n);
  expect(total(deposits.map(({ marketValue }) => marketValue))).toBe(
    obligation.depositedValue,
  );
  expect(borrows.map(({ borrowReserve }) => borrowReserve)).toEqual([
    address("8K9WC8xoh2rtQNY7iEGXtPvfbDCi563SdWhCAhuMP2xE"),
  ]);
});

test("address of the metadata of a market", async () => {
  const [metadata] = await findMarketMetadataPda({
    lendingMarket: address("Ae3crzYbyebDFWHBG3whAKgiK13ByjKKsG1LiSFdYPKo"),
  });
  expect(metadata).toBe(addressOf("marketMetadata"));
});
