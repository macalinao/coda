import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  numberTypeNode,
  pdaLinkNode,
  pdaValueNode,
  programIdValueNode,
  setInstructionAccountDefaultValuesVisitor,
  updateInstructionsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

const withoutToken2022Default = {
  accounts: { token2022Program: { defaultValue: null } },
};

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/jupiter-swap",
  },
  visitors: [
    updateProgramsVisitor({ jupiter: { name: "jupiterSwap" } }),
    addPdasVisitor({
      jupiterSwap: [
        {
          name: "programAuthority",
          docs: [
            "Owner of the token accounts which routes with shared accounts use",
          ],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "authority"),
            variablePdaSeedNode(
              "id",
              numberTypeNode("u8"),
              "Index of the authority",
            ),
          ],
        },
        {
          name: "eventAuthority",
          docs: ["Signer of the events of the program"],
          seeds: [constantPdaSeedNodeFromString("utf8", "__event_authority")],
        },
      ],
    }),
    setInstructionAccountDefaultValuesVisitor([
      { account: "program", defaultValue: programIdValueNode() },
      {
        account: "programAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("programAuthority")),
      },
    ]),
    // Codama gives every account with the name of a token program a default, but
    // this one is optional, and the transactions of Jupiter leave it out.
    updateInstructionsVisitor({
      exactOutRoute: withoutToken2022Default,
      sharedAccountsExactOutRoute: withoutToken2022Default,
      sharedAccountsRoute: withoutToken2022Default,
      sharedAccountsRouteWithTokenLedger: withoutToken2022Default,
    }),
  ],
});
