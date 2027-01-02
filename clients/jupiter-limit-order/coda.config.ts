import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  flattenInstructionDataArgumentsVisitor,
  noneValueNode,
  numberTypeNode,
  pdaLinkNode,
  pdaValueNode,
  programIdValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  unwrapDefinedTypesVisitor,
  updateAccountsVisitor,
  updateInstructionsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/jupiter-limit-order",
  },
  visitors: [
    updateProgramsVisitor({ limitOrder2: { name: "jupiterLimitOrder" } }),
    unwrapDefinedTypesVisitor([
      "cancelDustOrderParams",
      "fillOrderParams",
      "flashFillOrderParams",
      "initializeOrderParams",
      "preFlashFillOrderParams",
      "updateFeeParams",
    ]),
    flattenInstructionDataArgumentsVisitor(),
    updateInstructionsVisitor({
      initializeOrder: {
        arguments: { reserved: { defaultValue: noneValueNode() } },
      },
    }),
    addPdasVisitor({
      jupiterLimitOrder: [
        {
          name: "order",
          docs: ["Limit order of a wallet"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "order"),
            variablePdaSeedNode("maker", publicKeyTypeNode()),
            variablePdaSeedNode(
              "uniqueId",
              numberTypeNode("u64"),
              "Number which the maker chooses",
            ),
          ],
        },
        {
          name: "fee",
          docs: [
            "Fees of the program, and the owner of the accounts which collect them",
          ],
          seeds: [constantPdaSeedNodeFromString("utf8", "fee")],
        },
        {
          name: "eventAuthority",
          docs: ["Signer of the events of the program"],
          seeds: [constantPdaSeedNodeFromString("utf8", "__event_authority")],
        },
      ],
    }),
    updateAccountsVisitor({
      order: { pda: pdaLinkNode("order") },
      fee: { pda: pdaLinkNode("fee") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      { account: "program", defaultValue: programIdValueNode() },
      {
        account: "order",
        instruction: "initializeOrder",
        defaultValue: pdaValueNode(pdaLinkNode("order")),
      },
      { account: "fee", defaultValue: pdaValueNode(pdaLinkNode("fee")) },
      {
        account: "feeAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("fee")),
      },
      {
        account: "eventAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("eventAuthority")),
      },
    ]),
  ],
});
