import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  numberTypeNode,
  pdaLinkNode,
  pdaValueNode,
  programIdValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  updateAccountsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/jupiter-dca",
  },
  visitors: [
    // The IDL does not have the address of the program.
    updateProgramsVisitor({
      dca: {
        name: "jupiterDca",
        publicKey: "DCA265Vj8a9CEuX1eb1LWRnDT7uK6q1xMipnNyatn23M",
      },
    }),
    addPdasVisitor({
      jupiterDca: [
        {
          name: "dca",
          docs: ["Recurring order of a wallet"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "dca"),
            variablePdaSeedNode("user", publicKeyTypeNode()),
            variablePdaSeedNode("inputMint", publicKeyTypeNode()),
            variablePdaSeedNode("outputMint", publicKeyTypeNode()),
            variablePdaSeedNode(
              "applicationIdx",
              numberTypeNode("u64"),
              "Number which the user chooses, usually a timestamp",
            ),
          ],
        },
        {
          name: "feeAuthority",
          docs: ["Owner of the accounts which collect the fees"],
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
      dca: { pda: pdaLinkNode("dca") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      { account: "program", defaultValue: programIdValueNode() },
      {
        account: "dca",
        instruction: "openDca",
        defaultValue: pdaValueNode(pdaLinkNode("dca")),
      },
      {
        account: "dca",
        instruction: "openDcaV2",
        defaultValue: pdaValueNode(pdaLinkNode("dca")),
      },
      {
        account: "feeAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("feeAuthority")),
      },
      {
        account: "eventAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("eventAuthority")),
      },
    ]),
  ],
});
