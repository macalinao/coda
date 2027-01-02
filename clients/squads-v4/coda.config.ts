import type { TypeNode } from "@macalinao/coda";
import {
  addPdasVisitor,
  arrayTypeNode,
  bottomUpTransformerVisitor,
  bytesTypeNode,
  constantPdaSeedNodeFromString,
  defineConfig,
  definedTypeLinkNode,
  flattenInstructionDataArgumentsVisitor,
  numberTypeNode,
  pdaLinkNode,
  pdaValueNode,
  prefixedCountNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  sizePrefixTypeNode,
  unwrapDefinedTypesVisitor,
  updateAccountsVisitor,
  updateInstructionsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

// The message of a vault transaction is stored with u32 lengths, but passed to
// the program with u8 and u16 ones. The IDL refers to the latter as SmallVec,
// which it does not define.
const smallVec = (item: TypeNode, length: "u8" | "u16" = "u8") =>
  arrayTypeNode(item, prefixedCountNode(numberTypeNode(length)));

const SMALL_VECS: Record<string, TypeNode> = {
  smallVecU8Pubkey: smallVec(publicKeyTypeNode()),
  smallVecU8U8: sizePrefixTypeNode(bytesTypeNode(), numberTypeNode("u8")),
  smallVecU16U8: sizePrefixTypeNode(bytesTypeNode(), numberTypeNode("u16")),
  smallVecU8CompiledInstruction: smallVec(
    definedTypeLinkNode("compiledInstruction"),
  ),
  smallVecU8MessageAddressTableLookup: smallVec(
    definedTypeLinkNode("messageAddressTableLookup"),
  ),
};

const defineSmallVecsVisitor = bottomUpTransformerVisitor(
  Object.entries(SMALL_VECS).map(([name, type]) => ({
    select: `[definedTypeLinkNode]${name}`,
    transform: () => type,
  })),
);

const PREFIX = constantPdaSeedNodeFromString("utf8", "multisig");
const multisigSeed = variablePdaSeedNode("multisig", publicKeyTypeNode());
const transactionIndexSeed = variablePdaSeedNode(
  "transactionIndex",
  numberTypeNode("u64"),
);

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/squads-v4",
  },
  visitors: [
    // The IDL does not have the address of the program.
    updateProgramsVisitor({
      squadsMultisigProgram: {
        name: "squadsV4",
        publicKey: "SQDS4ep65T869zMMBKyuUq6aD6EgTu8psMjkvj52pCf",
      },
    }),
    defineSmallVecsVisitor,
    // Most instructions take their arguments in a struct named `args`.
    unwrapDefinedTypesVisitor([
      "batchAddTransactionArgs",
      "batchCreateArgs",
      "configTransactionCreateArgs",
      "multisigAddMemberArgs",
      "multisigAddSpendingLimitArgs",
      "multisigChangeThresholdArgs",
      "multisigCreateArgs",
      "multisigCreateArgsV2",
      "multisigRemoveMemberArgs",
      "multisigRemoveSpendingLimitArgs",
      "multisigSetConfigAuthorityArgs",
      "multisigSetRentCollectorArgs",
      "multisigSetTimeLockArgs",
      "programConfigInitArgs",
      "programConfigSetAuthorityArgs",
      "programConfigSetMultisigCreationFeeArgs",
      "programConfigSetTreasuryArgs",
      "proposalCreateArgs",
      "proposalVoteArgs",
      "spendingLimitUseArgs",
      "transactionBufferCreateArgs",
      "transactionBufferExtendArgs",
      "vaultTransactionCreateArgs",
    ]),
    flattenInstructionDataArgumentsVisitor(),
    addPdasVisitor({
      squadsV4: [
        {
          name: "programConfig",
          docs: [
            "Settings of the program, such as the fee to create a multisig",
          ],
          seeds: [
            PREFIX,
            constantPdaSeedNodeFromString("utf8", "program_config"),
          ],
        },
        {
          name: "multisig",
          docs: ["Members and settings of a multisig"],
          seeds: [
            PREFIX,
            constantPdaSeedNodeFromString("utf8", "multisig"),
            variablePdaSeedNode("createKey", publicKeyTypeNode()),
          ],
        },
        {
          name: "vault",
          docs: ["Wallet of a multisig, which holds its assets"],
          seeds: [
            PREFIX,
            multisigSeed,
            constantPdaSeedNodeFromString("utf8", "vault"),
            variablePdaSeedNode("vaultIndex", numberTypeNode("u8")),
          ],
        },
        {
          name: "transaction",
          docs: [
            "Vault transaction, config transaction, or batch of a multisig",
          ],
          seeds: [
            PREFIX,
            multisigSeed,
            constantPdaSeedNodeFromString("utf8", "transaction"),
            transactionIndexSeed,
          ],
        },
        {
          name: "proposal",
          docs: ["Votes on a transaction of a multisig"],
          seeds: [
            PREFIX,
            multisigSeed,
            constantPdaSeedNodeFromString("utf8", "transaction"),
            transactionIndexSeed,
            constantPdaSeedNodeFromString("utf8", "proposal"),
          ],
        },
        {
          name: "batchTransaction",
          docs: ["Transaction in a batch"],
          seeds: [
            PREFIX,
            multisigSeed,
            constantPdaSeedNodeFromString("utf8", "transaction"),
            variablePdaSeedNode("batchIndex", numberTypeNode("u64")),
            constantPdaSeedNodeFromString("utf8", "batch_transaction"),
            variablePdaSeedNode(
              "transactionIndex",
              numberTypeNode("u32"),
              "Position in the batch, starting at 1",
            ),
          ],
        },
        {
          name: "spendingLimit",
          docs: ["Amount which members can spend without a proposal"],
          seeds: [
            PREFIX,
            multisigSeed,
            constantPdaSeedNodeFromString("utf8", "spending_limit"),
            variablePdaSeedNode("createKey", publicKeyTypeNode()),
          ],
        },
        {
          name: "transactionBuffer",
          docs: ["Message of a vault transaction, which is uploaded in parts"],
          seeds: [
            PREFIX,
            multisigSeed,
            constantPdaSeedNodeFromString("utf8", "transaction_buffer"),
            variablePdaSeedNode("creator", publicKeyTypeNode()),
            variablePdaSeedNode("bufferIndex", numberTypeNode("u8")),
          ],
        },
        {
          name: "ephemeralSigner",
          docs: ["Additional signer of a vault transaction"],
          seeds: [
            PREFIX,
            variablePdaSeedNode("transaction", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "ephemeral_signer"),
            variablePdaSeedNode("ephemeralSignerIndex", numberTypeNode("u8")),
          ],
        },
      ],
    }),
    // This instruction contains the accounts of `vaultTransactionCreate`.
    updateInstructionsVisitor({
      vaultTransactionCreateFromBuffer: {
        accounts: {
          vaultTransactionCreateMultisig: { name: "multisig" },
          vaultTransactionCreateTransaction: { name: "transaction" },
          vaultTransactionCreateCreator: { name: "creator" },
          vaultTransactionCreateRentPayer: { name: "rentPayer" },
          vaultTransactionCreateSystemProgram: { name: "systemProgram" },
          creator: { name: "bufferCreator" },
        },
      },
    }),
    updateAccountsVisitor({
      batch: { pda: pdaLinkNode("transaction") },
      configTransaction: { pda: pdaLinkNode("transaction") },
      multisig: { pda: pdaLinkNode("multisig") },
      programConfig: { pda: pdaLinkNode("programConfig") },
      proposal: { pda: pdaLinkNode("proposal") },
      spendingLimit: { pda: pdaLinkNode("spendingLimit") },
      transactionBuffer: { pda: pdaLinkNode("transactionBuffer") },
      vaultBatchTransaction: { pda: pdaLinkNode("batchTransaction") },
      vaultTransaction: { pda: pdaLinkNode("transaction") },
    }),
    // The last four only apply to the instructions which have all the seeds.
    setInstructionAccountDefaultValuesVisitor([
      ...["multisigCreate", "multisigCreateV2"].map((instruction) => ({
        account: "multisig",
        instruction,
        defaultValue: pdaValueNode(pdaLinkNode("multisig")),
      })),
      ...[
        "programConfig",
        "proposal",
        "spendingLimit",
        "transactionBuffer",
      ].map((account) => ({
        account,
        defaultValue: pdaValueNode(pdaLinkNode(account)),
      })),
    ]),
  ],
});
