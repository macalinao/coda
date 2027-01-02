import type {
  Obligation,
  ObligationCollateral,
  ObligationLiquidity,
} from "./generated/index.ts";
import {
  getObligationCollateralDecoder,
  getObligationLiquidityDecoder,
} from "./generated/index.ts";

/** Deposits and borrows of an obligation. */
export interface ObligationPositions {
  readonly deposits: ObligationCollateral[];
  readonly borrows: ObligationLiquidity[];
}

/** Decodes the deposits and the borrows of an obligation. */
export function getObligationPositions({
  positions,
  depositsLen,
  borrowsLen,
}: Pick<
  Obligation,
  "positions" | "depositsLen" | "borrowsLen"
>): ObligationPositions {
  const collateral = getObligationCollateralDecoder();
  const liquidity = getObligationLiquidityDecoder();
  const borrowsOffset = depositsLen * collateral.fixedSize;
  return {
    deposits: Array.from({ length: depositsLen }, (_, index) =>
      collateral.decode(positions, index * collateral.fixedSize),
    ),
    borrows: Array.from({ length: borrowsLen }, (_, index) =>
      liquidity.decode(positions, borrowsOffset + index * liquidity.fixedSize),
    ),
  };
}
