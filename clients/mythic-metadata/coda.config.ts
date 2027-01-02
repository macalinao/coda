import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  flattenInstructionDataArgumentsVisitor,
  numberTypeNode,
  pdaLinkNode,
  pdaValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  unwrapDefinedTypesVisitor,
  updateAccountsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/mythic-metadata",
  },
  visitors: [
    // Every instruction takes its arguments in a struct named `args`.
    unwrapDefinedTypesVisitor([
      "appendMetadataCollectionArgs",
      "appendMetadataItemArgs",
      "appendMetadataItemsArgs",
      "createMetadataArgs",
      "createMetadataKeyArgs",
      "setCollectionUpdateAuthorityArgs",
      "updateMetadataItemArgs",
    ]),
    flattenInstructionDataArgumentsVisitor(),
    addPdasVisitor({
      mythicMetadata: [
        {
          name: "metadataKey",
          docs: ["Definition of a kind of metadata value"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "mythic_metadata"),
            constantPdaSeedNodeFromString("utf8", "metadata_key"),
            variablePdaSeedNode("id", numberTypeNode("u64")),
          ],
        },
        {
          name: "metadata",
          docs: ["Metadata which an authority issued about a subject"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "mythic_metadata"),
            constantPdaSeedNodeFromString("utf8", "metadata"),
            variablePdaSeedNode(
              "metadataMetadataKey",
              publicKeyTypeNode(),
              "Metadata key of the whole metadata account, such as the DAO profile",
            ),
            variablePdaSeedNode(
              "issuingAuthority",
              publicKeyTypeNode(),
              "Authority which issued the metadata",
            ),
            variablePdaSeedNode(
              "subject",
              publicKeyTypeNode(),
              "What the metadata is about, such as a realm",
            ),
          ],
        },
      ],
    }),
    updateAccountsVisitor({
      metadata: { pda: pdaLinkNode("metadata") },
      metadataKey: { pda: pdaLinkNode("metadataKey") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "metadata",
        instruction: "createMetadata",
        defaultValue: pdaValueNode(pdaLinkNode("metadata")),
      },
      {
        account: "metadataKey",
        instruction: "createMetadataKey",
        defaultValue: pdaValueNode(pdaLinkNode("metadataKey")),
      },
    ]),
  ],
});
