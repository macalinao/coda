import {
  accountValueNode,
  addPdasVisitor,
  bottomUpTransformerVisitor,
  bytesTypeNode,
  constantPdaSeedNodeFromString,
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
  sizeDiscriminatorNode,
  stringTypeNode,
  structFieldTypeNode,
  updateAccountsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

// The program reads its accounts by position. The only optional one, the extra
// oracle of a reserve, comes last and is left out if the reserve has none.
const omitUnusedOptionalAccountsVisitor = bottomUpTransformerVisitor([
  {
    select: "[instructionNode]",
    transform: (node) =>
      isNode(node, "instructionNode")
        ? instructionNode({ ...node, optionalAccountStrategy: "omitted" })
        : node,
  },
]);

const UTF8_FIELDS = new Set<string>([
  "marketName",
  "marketDescription",
  "marketImageUrl",
]);

// An IDL can only describe bytes and padded strings as arrays of numbers.
const byteArraysVisitor = bottomUpTransformerVisitor([
  {
    select: "[structFieldTypeNode]",
    transform: (node) =>
      isNode(node, "structFieldTypeNode") &&
      isNode(node.type, "arrayTypeNode") &&
      isNode(node.type.item, "numberTypeNode") &&
      isNode(node.type.count, "fixedCountNode")
        ? structFieldTypeNode({
            ...node,
            type: fixedSizeTypeNode(
              UTF8_FIELDS.has(node.name)
                ? stringTypeNode("utf8")
                : bytesTypeNode(),
              node.type.count.value,
            ),
          })
        : node,
  },
]);

const sized = (size: number) => ({
  size,
  discriminators: [sizeDiscriminatorNode(size)],
});

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/save-lending",
  },
  visitors: [
    omitUnusedOptionalAccountsVisitor,
    byteArraysVisitor,
    addPdasVisitor({
      saveLending: [
        {
          name: "lendingMarketAuthority",
          docs: ["Signer of a lending market"],
          seeds: [variablePdaSeedNode("lendingMarket", publicKeyTypeNode())],
        },
        {
          name: "marketMetadata",
          docs: ["Metadata of a lending market"],
          seeds: [
            variablePdaSeedNode("lendingMarket", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "MetaData"),
          ],
        },
      ],
    }),
    // The accounts have no discriminator, but each type has its own size.
    updateAccountsVisitor({
      reserve: sized(619),
      obligation: sized(1300),
      lendingMarket: sized(290),
      marketMetadata: { ...sized(829), pda: pdaLinkNode("marketMetadata") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "instructions",
        defaultValue: publicKeyValueNode(
          "Sysvar1nstructions1111111111111111111111111",
          "instructions",
        ),
      },
      {
        account: "lendingMarketAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("lendingMarketAuthority"), [
          pdaSeedValueNode("lendingMarket", accountValueNode("lendingMarket")),
        ]),
      },
      {
        account: "lendingMarketMetadata",
        defaultValue: pdaValueNode(pdaLinkNode("marketMetadata"), [
          pdaSeedValueNode("lendingMarket", accountValueNode("lendingMarket")),
        ]),
      },
    ]),
  ],
});
