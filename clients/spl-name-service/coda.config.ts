import {
  accountValueNode,
  addPdasVisitor,
  argumentValueNode,
  bottomUpTransformerVisitor,
  bytesTypeNode,
  defineConfig,
  fixedSizeTypeNode,
  instructionNode,
  isNode,
  pdaLinkNode,
  pdaSeedValueNode,
  pdaValueNode,
  publicKeyTypeNode,
  publicKeyValueNode,
  setInstructionAccountDefaultValuesVisitor,
  structFieldTypeNode,
  updateAccountsVisitor,
  updateInstructionsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

// The program does not publish an IDL. The one in idls/ was written from its
// source: https://github.com/solana-labs/solana-program-library/tree/264ca72d/name-service/program

// The program reads its accounts by position, and takes the presence of an
// optional account as its use. Anchor's convention of passing the program ID in
// its place would fail.
const omitUnusedOptionalAccountsVisitor = bottomUpTransformerVisitor([
  {
    select: "[instructionNode]",
    transform: (node) =>
      isNode(node, "instructionNode")
        ? instructionNode({ ...node, optionalAccountStrategy: "omitted" })
        : node,
  },
]);

// The data has no length prefix. It takes up the rest of the account.
const unprefixedDataVisitor = bottomUpTransformerVisitor([
  {
    select: "[accountNode]nameRecord.[structFieldTypeNode]data",
    transform: (node) =>
      isNode(node, "structFieldTypeNode")
        ? structFieldTypeNode({ ...node, type: bytesTypeNode() })
        : node,
  },
]);

// Stands for "no class" and "no parent".
const DEFAULT_ADDRESS = publicKeyValueNode("11111111111111111111111111111111");

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/spl-name-service",
  },
  visitors: [
    omitUnusedOptionalAccountsVisitor,
    unprefixedDataVisitor,
    addPdasVisitor({
      splNameService: [
        {
          name: "nameRecord",
          docs: ["Name record of a hashed name"],
          seeds: [
            variablePdaSeedNode(
              "hashedName",
              fixedSizeTypeNode(bytesTypeNode(), 32),
              'SHA-256 hash of the prefix "SPL Name Service" followed by the name',
            ),
            variablePdaSeedNode(
              "nameClass",
              publicKeyTypeNode(),
              "Class of the name record, or the default address if it has none",
            ),
            variablePdaSeedNode(
              "parentName",
              publicKeyTypeNode(),
              "Parent name record, or the default address if it has none",
            ),
          ],
        },
      ],
    }),
    updateAccountsVisitor({
      nameRecord: { pda: pdaLinkNode("nameRecord") },
    }),
    // The default address as a class does not sign.
    updateInstructionsVisitor({
      create: { accounts: { nameClass: { isSigner: "either" } } },
      transfer: { accounts: { nameClass: { isSigner: "either" } } },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "nameClass",
        instruction: "create",
        defaultValue: DEFAULT_ADDRESS,
      },
      {
        account: "parentName",
        instruction: "create",
        defaultValue: DEFAULT_ADDRESS,
      },
      {
        account: "nameAccount",
        instruction: "create",
        defaultValue: pdaValueNode(pdaLinkNode("nameRecord"), [
          pdaSeedValueNode("hashedName", argumentValueNode("hashedName")),
          pdaSeedValueNode("nameClass", accountValueNode("nameClass")),
          pdaSeedValueNode("parentName", accountValueNode("parentName")),
        ]),
      },
    ]),
  ],
});
