import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  pdaLinkNode,
  pdaValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  updateAccountsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/directed-stake",
  },
  visitors: [
    addPdasVisitor({
      directedStake: [
        {
          name: "director",
          docs: ["Validator which an authority directs its stake to"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "director"),
            variablePdaSeedNode("authority", publicKeyTypeNode()),
          ],
        },
      ],
    }),
    updateAccountsVisitor({
      director: { pda: pdaLinkNode("director") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "director",
        defaultValue: pdaValueNode(pdaLinkNode("director")),
      },
    ]),
  ],
});
