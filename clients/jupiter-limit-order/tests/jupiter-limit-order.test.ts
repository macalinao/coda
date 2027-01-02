import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findFeePda,
  findOrderPda,
  getCancelOrderInstructionAsync,
  getFeeCodec,
  getFillOrderInstructionAsync,
  getInitializeOrderInstructionAsync,
  getOrderCodec,
  parseCancelOrderInstruction,
  parseFillOrderInstruction,
  parseInitializeOrderInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("fee", async () => {
    await expectAccount("fee", getFeeCodec(), () => findFeePda());
  });

  test("order", async () => {
    await expectAccount("order", getOrderCodec(), ({ maker, uniqueId }) =>
      findOrderPda({ maker, uniqueId }),
    );
  });
});

describe("instructions", () => {
  test("cancel order", async () => {
    await expectInstruction(
      "cancelOrder",
      parseCancelOrderInstruction,
      getCancelOrderInstructionAsync,
      { derived: ["eventAuthority"] },
    );
  });

  test("fill order", async () => {
    await expectInstruction(
      "fillOrder",
      parseFillOrderInstruction,
      getFillOrderInstructionAsync,
      { derived: ["eventAuthority"], remainingAccounts: 52 },
    );
  });

  test("initialize order", async () => {
    await expectInstruction(
      "initializeOrder",
      parseInitializeOrderInstruction,
      getInitializeOrderInstructionAsync,
      { derived: ["order", "inputMintReserve", "fee", "eventAuthority"] },
    );
  });
});
