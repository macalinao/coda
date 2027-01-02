import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findStreamPda,
  getCancelInstructionAsync,
  getCreateInstructionAsync,
  getCreateUncheckedWithPayerInstructionAsync,
  getCreateV2InstructionAsync,
  getStreamCodec,
  getTransferSenderInstruction,
  getWithdrawInstructionAsync,
  parseCancelInstruction,
  parseCreateInstruction,
  parseCreateUncheckedWithPayerInstruction,
  parseCreateV2Instruction,
  parseTransferSenderInstruction,
  parseWithdrawInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("stream", async () => {
    await expectAccount("stream", getStreamCodec(), ({ mint, payer, nonce }) =>
      findStreamPda({ mint, payer, nonce }),
    );
  });
});

describe("instructions", () => {
  test("cancel", async () => {
    await expectInstruction(
      "cancel",
      parseCancelInstruction,
      getCancelInstructionAsync,
      { derived: ["escrowTokens"], trailingBytes: 10 },
    );
  });

  test("create", async () => {
    await expectInstruction(
      "create",
      parseCreateInstruction,
      getCreateInstructionAsync,
      { derived: ["escrowTokens"], remainingAccounts: 1, trailingBytes: 10 },
    );
  });

  test("create unchecked with payer", async () => {
    await expectInstruction(
      "createUncheckedWithPayer",
      parseCreateUncheckedWithPayerInstruction,
      getCreateUncheckedWithPayerInstructionAsync,
      { derived: ["escrowTokens"] },
    );
  });

  test("create v2", async () => {
    await expectInstruction(
      "createV2",
      parseCreateV2Instruction,
      getCreateV2InstructionAsync,
      { derived: ["metadata", "escrowTokens"], trailingBytes: 10 },
    );
  });

  test("transfer sender", async () => {
    await expectInstruction(
      "transferSender",
      parseTransferSenderInstruction,
      getTransferSenderInstruction,
    );
  });

  test("withdraw", async () => {
    await expectInstruction(
      "withdraw",
      parseWithdrawInstruction,
      getWithdrawInstructionAsync,
      { derived: ["escrowTokens"] },
    );
  });
});
