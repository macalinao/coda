import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findMultisigPda,
  findTransactionPda,
  getActivateTransactionInstruction,
  getAddInstructionInstruction,
  getApproveTransactionInstruction,
  getCancelTransactionInstruction,
  getCreateInstructionAsync,
  getCreateTransactionInstruction,
  getExecuteInstructionInstruction,
  getExecuteTransactionInstruction,
  getMsCodec,
  getMsInstructionCodec,
  getMsTransactionCodec,
  parseActivateTransactionInstruction,
  parseAddInstructionInstruction,
  parseApproveTransactionInstruction,
  parseCancelTransactionInstruction,
  parseCreateInstruction,
  parseCreateTransactionInstruction,
  parseExecuteInstructionInstruction,
  parseExecuteTransactionInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("ms", async () => {
    await expectAccount("ms", getMsCodec(), ({ createKey }) =>
      findMultisigPda({ createKey }),
    );
  });

  test("ms instruction", async () => {
    await expectAccount("msInstruction", getMsInstructionCodec());
  });

  test("ms transaction", async () => {
    await expectAccount(
      "msTransaction",
      getMsTransactionCodec(),
      ({ ms, transactionIndex }) =>
        findTransactionPda({ multisig: ms, transactionIndex }),
    );
  });
});

describe("instructions", () => {
  test("activate transaction", async () => {
    await expectInstruction(
      "activateTransaction",
      parseActivateTransactionInstruction,
      getActivateTransactionInstruction,
    );
  });

  test("add instruction", async () => {
    await expectInstruction(
      "addInstruction",
      parseAddInstructionInstruction,
      getAddInstructionInstruction,
    );
  });

  test("approve transaction", async () => {
    await expectInstruction(
      "approveTransaction",
      parseApproveTransactionInstruction,
      getApproveTransactionInstruction,
    );
  });

  test("cancel transaction", async () => {
    await expectInstruction(
      "cancelTransaction",
      parseCancelTransactionInstruction,
      getCancelTransactionInstruction,
    );
  });

  test("create", async () => {
    await expectInstruction(
      "create",
      parseCreateInstruction,
      getCreateInstructionAsync,
      { derived: ["multisig"] },
    );
  });

  test("create transaction", async () => {
    await expectInstruction(
      "createTransaction",
      parseCreateTransactionInstruction,
      getCreateTransactionInstruction,
    );
  });

  test("execute instruction", async () => {
    await expectInstruction(
      "executeInstruction",
      parseExecuteInstructionInstruction,
      getExecuteInstructionInstruction,
      { remainingAccounts: 10 },
    );
  });

  test("execute transaction", async () => {
    await expectInstruction(
      "executeTransaction",
      parseExecuteTransactionInstruction,
      getExecuteTransactionInstruction,
      { remainingAccounts: 4 },
    );
  });
});
