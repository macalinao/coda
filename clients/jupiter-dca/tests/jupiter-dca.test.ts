import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findDcaPda,
  getDcaCodec,
  getFulfillFlashFillInstructionAsync,
  getInitiateFlashFillInstruction,
  getOpenDcaV2InstructionAsync,
  getTransferInstructionAsync,
  parseFulfillFlashFillInstruction,
  parseInitiateFlashFillInstruction,
  parseOpenDcaV2Instruction,
  parseTransferInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("dca", async () => {
    await expectAccount(
      "dca",
      getDcaCodec(),
      ({ user, inputMint, outputMint, idx }) =>
        findDcaPda({ user, inputMint, outputMint, applicationIdx: idx }),
    );
  });
});

describe("instructions", () => {
  test("fulfill flash fill", async () => {
    await expectInstruction(
      "fulfillFlashFill",
      parseFulfillFlashFillInstruction,
      getFulfillFlashFillInstructionAsync,
      { derived: ["feeAuthority", "eventAuthority"] },
    );
  });

  test("initiate flash fill", async () => {
    await expectInstruction(
      "initiateFlashFill",
      parseInitiateFlashFillInstruction,
      getInitiateFlashFillInstruction,
    );
  });

  test("open dca v2", async () => {
    await expectInstruction(
      "openDcaV2",
      parseOpenDcaV2Instruction,
      getOpenDcaV2InstructionAsync,
      { derived: ["dca", "eventAuthority"] },
    );
  });

  test("transfer", async () => {
    await expectInstruction(
      "transfer",
      parseTransferInstruction,
      getTransferInstructionAsync,
      { derived: ["eventAuthority"] },
    );
  });
});
