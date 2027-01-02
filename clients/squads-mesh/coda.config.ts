import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  numberTypeNode,
  pdaLinkNode,
  pdaValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  updateAccountsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

const PREFIX = constantPdaSeedNodeFromString("utf8", "squad");
const multisigSeed = variablePdaSeedNode("multisig", publicKeyTypeNode());

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/squads-mesh",
  },
  visitors: [
    // The IDL does not have the address of the program.
    updateProgramsVisitor({
      mesh: {
        name: "squadsMesh",
        publicKey: "SMPLVC8MxZ5Bf5EfF7PaMiTCxoBAcmkbM2vkrvMK8ho",
      },
    }),
    addPdasVisitor({
      squadsMesh: [
        {
          name: "multisig",
          docs: ["Members and settings of a multisig"],
          seeds: [
            PREFIX,
            variablePdaSeedNode("createKey", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "multisig"),
          ],
        },
        {
          name: "authority",
          docs: [
            "Wallet of a multisig. The one with the index 1 is its main vault",
          ],
          seeds: [
            PREFIX,
            multisigSeed,
            variablePdaSeedNode("authorityIndex", numberTypeNode("u32")),
            constantPdaSeedNodeFromString("utf8", "authority"),
          ],
        },
        {
          name: "transaction",
          docs: ["Transaction of a multisig, and the votes on it"],
          seeds: [
            PREFIX,
            multisigSeed,
            variablePdaSeedNode("transactionIndex", numberTypeNode("u32")),
            constantPdaSeedNodeFromString("utf8", "transaction"),
          ],
        },
        {
          name: "instruction",
          docs: ["Instruction of a transaction"],
          seeds: [
            PREFIX,
            variablePdaSeedNode("transaction", publicKeyTypeNode()),
            variablePdaSeedNode(
              "instructionIndex",
              numberTypeNode("u8"),
              "Position in the transaction, starting at 1",
            ),
            constantPdaSeedNodeFromString("utf8", "instruction"),
          ],
        },
      ],
    }),
    updateAccountsVisitor({
      ms: { pda: pdaLinkNode("multisig") },
      msInstruction: { pda: pdaLinkNode("instruction") },
      msTransaction: { pda: pdaLinkNode("transaction") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "multisig",
        instruction: "create",
        defaultValue: pdaValueNode(pdaLinkNode("multisig")),
      },
    ]),
  ],
});
