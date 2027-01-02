import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findMultisigPda,
  findProgramConfigPda,
  findProposalPda,
  findSpendingLimitPda,
  findTransactionBufferPda,
  findTransactionPda,
  getBatchAccountsCloseInstruction,
  getBatchAddTransactionInstruction,
  getBatchCodec,
  getBatchCreateInstruction,
  getBatchExecuteTransactionInstruction,
  getConfigTransactionAccountsCloseInstruction,
  getConfigTransactionCodec,
  getConfigTransactionCreateInstruction,
  getConfigTransactionExecuteInstruction,
  getMultisigAddSpendingLimitInstructionAsync,
  getMultisigCodec,
  getMultisigCreateV2InstructionAsync,
  getMultisigSetConfigAuthorityInstruction,
  getProgramConfigCodec,
  getProposalActivateInstruction,
  getProposalApproveInstruction,
  getProposalCancelInstruction,
  getProposalCancelV2Instruction,
  getProposalCodec,
  getProposalCreateInstructionAsync,
  getProposalRejectInstruction,
  getSpendingLimitCodec,
  getSpendingLimitUseInstruction,
  getTransactionBufferCodec,
  getVaultBatchTransactionAccountCloseInstruction,
  getVaultBatchTransactionCodec,
  getVaultTransactionAccountsCloseInstruction,
  getVaultTransactionCodec,
  getVaultTransactionCreateInstruction,
  getVaultTransactionExecuteInstruction,
  parseBatchAccountsCloseInstruction,
  parseBatchAddTransactionInstruction,
  parseBatchCreateInstruction,
  parseBatchExecuteTransactionInstruction,
  parseConfigTransactionAccountsCloseInstruction,
  parseConfigTransactionCreateInstruction,
  parseConfigTransactionExecuteInstruction,
  parseMultisigAddSpendingLimitInstruction,
  parseMultisigCreateV2Instruction,
  parseMultisigSetConfigAuthorityInstruction,
  parseProposalActivateInstruction,
  parseProposalApproveInstruction,
  parseProposalCancelInstruction,
  parseProposalCancelV2Instruction,
  parseProposalCreateInstruction,
  parseProposalRejectInstruction,
  parseSpendingLimitUseInstruction,
  parseVaultBatchTransactionAccountCloseInstruction,
  parseVaultTransactionAccountsCloseInstruction,
  parseVaultTransactionCreateInstruction,
  parseVaultTransactionExecuteInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("batch", async () => {
    await expectAccount("batch", getBatchCodec(), ({ multisig, index }) =>
      findTransactionPda({ multisig, transactionIndex: index }),
    );
  });

  test("config transaction", async () => {
    await expectAccount(
      "configTransaction",
      getConfigTransactionCodec(),
      ({ multisig, index }) =>
        findTransactionPda({ multisig, transactionIndex: index }),
    );
  });

  test("multisig", async () => {
    await expectAccount("multisig", getMultisigCodec(), ({ createKey }) =>
      findMultisigPda({ createKey }),
    );
  });

  test("program config", async () => {
    await expectAccount("programConfig", getProgramConfigCodec(), () =>
      findProgramConfigPda(),
    );
  });

  test("proposal", async () => {
    await expectAccount(
      "proposal",
      getProposalCodec(),
      ({ multisig, transactionIndex }) =>
        findProposalPda({ multisig, transactionIndex }),
    );
  });

  test("spending limit", async () => {
    await expectAccount(
      "spendingLimit",
      getSpendingLimitCodec(),
      ({ multisig, createKey }) =>
        findSpendingLimitPda({ multisig, createKey }),
    );
  });

  test("transaction buffer", async () => {
    await expectAccount(
      "transactionBuffer",
      getTransactionBufferCodec(),
      ({ multisig, creator, bufferIndex }) =>
        findTransactionBufferPda({ multisig, creator, bufferIndex }),
    );
  });

  test("vault batch transaction", async () => {
    await expectAccount(
      "vaultBatchTransaction",
      getVaultBatchTransactionCodec(),
    );
  });

  test("vault transaction", async () => {
    await expectAccount(
      "vaultTransaction",
      getVaultTransactionCodec(),
      ({ multisig, index }) =>
        findTransactionPda({ multisig, transactionIndex: index }),
    );
  });
});

describe("instructions", () => {
  test("batch accounts close", async () => {
    await expectInstruction(
      "batchAccountsClose",
      parseBatchAccountsCloseInstruction,
      getBatchAccountsCloseInstruction,
    );
  });

  test("batch add transaction", async () => {
    await expectInstruction(
      "batchAddTransaction",
      parseBatchAddTransactionInstruction,
      getBatchAddTransactionInstruction,
    );
  });

  test("batch create", async () => {
    await expectInstruction(
      "batchCreate",
      parseBatchCreateInstruction,
      getBatchCreateInstruction,
    );
  });

  test("batch execute transaction", async () => {
    await expectInstruction(
      "batchExecuteTransaction",
      parseBatchExecuteTransactionInstruction,
      getBatchExecuteTransactionInstruction,
      { remainingAccounts: 3 },
    );
  });

  test("config transaction accounts close", async () => {
    await expectInstruction(
      "configTransactionAccountsClose",
      parseConfigTransactionAccountsCloseInstruction,
      getConfigTransactionAccountsCloseInstruction,
    );
  });

  test("config transaction create", async () => {
    await expectInstruction(
      "configTransactionCreate",
      parseConfigTransactionCreateInstruction,
      getConfigTransactionCreateInstruction,
    );
  });

  test("config transaction execute", async () => {
    await expectInstruction(
      "configTransactionExecute",
      parseConfigTransactionExecuteInstruction,
      getConfigTransactionExecuteInstruction,
      { remainingAccounts: 1 },
    );
  });

  test("multisig add spending limit", async () => {
    await expectInstruction(
      "multisigAddSpendingLimit",
      parseMultisigAddSpendingLimitInstruction,
      getMultisigAddSpendingLimitInstructionAsync,
      { derived: ["spendingLimit"] },
    );
  });

  test("multisig create v2", async () => {
    await expectInstruction(
      "multisigCreateV2",
      parseMultisigCreateV2Instruction,
      getMultisigCreateV2InstructionAsync,
      { derived: ["programConfig", "multisig"] },
    );
  });

  test("multisig set config authority", async () => {
    await expectInstruction(
      "multisigSetConfigAuthority",
      parseMultisigSetConfigAuthorityInstruction,
      getMultisigSetConfigAuthorityInstruction,
    );
  });

  test("proposal activate", async () => {
    await expectInstruction(
      "proposalActivate",
      parseProposalActivateInstruction,
      getProposalActivateInstruction,
    );
  });

  test("proposal approve", async () => {
    await expectInstruction(
      "proposalApprove",
      parseProposalApproveInstruction,
      getProposalApproveInstruction,
    );
  });

  test("proposal cancel", async () => {
    await expectInstruction(
      "proposalCancel",
      parseProposalCancelInstruction,
      getProposalCancelInstruction,
    );
  });

  test("proposal cancel v2", async () => {
    await expectInstruction(
      "proposalCancelV2",
      parseProposalCancelV2Instruction,
      getProposalCancelV2Instruction,
    );
  });

  test("proposal create", async () => {
    await expectInstruction(
      "proposalCreate",
      parseProposalCreateInstruction,
      getProposalCreateInstructionAsync,
      { derived: ["proposal"] },
    );
  });

  test("proposal reject", async () => {
    await expectInstruction(
      "proposalReject",
      parseProposalRejectInstruction,
      getProposalRejectInstruction,
    );
  });

  test("spending limit use", async () => {
    await expectInstruction(
      "spendingLimitUse",
      parseSpendingLimitUseInstruction,
      getSpendingLimitUseInstruction,
      { remainingAccounts: 1 },
    );
  });

  test("vault batch transaction account close", async () => {
    await expectInstruction(
      "vaultBatchTransactionAccountClose",
      parseVaultBatchTransactionAccountCloseInstruction,
      getVaultBatchTransactionAccountCloseInstruction,
    );
  });

  test("vault transaction accounts close", async () => {
    await expectInstruction(
      "vaultTransactionAccountsClose",
      parseVaultTransactionAccountsCloseInstruction,
      getVaultTransactionAccountsCloseInstruction,
    );
  });

  test("vault transaction create", async () => {
    await expectInstruction(
      "vaultTransactionCreate",
      parseVaultTransactionCreateInstruction,
      getVaultTransactionCreateInstruction,
    );
  });

  test("vault transaction execute", async () => {
    await expectInstruction(
      "vaultTransactionExecute",
      parseVaultTransactionExecuteInstruction,
      getVaultTransactionExecuteInstruction,
      { remainingAccounts: 8 },
    );
  });
});
