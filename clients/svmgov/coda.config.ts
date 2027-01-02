import {
  accountValueNode,
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  numberTypeNode,
  pdaLinkNode,
  pdaSeedValueNode,
  pdaValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  updateAccountsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/svmgov",
  },
  visitors: [
    updateProgramsVisitor({ svmgovProgram: { name: "svmgov" } }),
    addPdasVisitor({
      svmgov: [
        {
          name: "globalConfig",
          docs: ["Settings of the program"],
          seeds: [constantPdaSeedNodeFromString("utf8", "global_config")],
        },
        {
          name: "proposalIndex",
          docs: ["Number of proposals"],
          seeds: [constantPdaSeedNodeFromString("utf8", "index")],
        },
        {
          name: "proposal",
          docs: ["Proposal of a validator"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "proposal"),
            variablePdaSeedNode(
              "seed",
              numberTypeNode("u64"),
              "Number which the author chooses",
            ),
            variablePdaSeedNode(
              "splVoteAccount",
              publicKeyTypeNode(),
              "Vote account of the author",
            ),
          ],
        },
        {
          name: "support",
          docs: ["Support of a validator for voting on a proposal"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "support"),
            variablePdaSeedNode("proposal", publicKeyTypeNode()),
            variablePdaSeedNode("splVoteAccount", publicKeyTypeNode()),
          ],
        },
        {
          name: "vote",
          docs: ["Vote of a validator"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "vote"),
            variablePdaSeedNode("proposal", publicKeyTypeNode()),
            variablePdaSeedNode("splVoteAccount", publicKeyTypeNode()),
          ],
        },
        {
          name: "voteOverride",
          docs: [
            "Vote of a stake account, which replaces the vote of its validator",
          ],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "vote_override"),
            variablePdaSeedNode("proposal", publicKeyTypeNode()),
            variablePdaSeedNode("splStakeAccount", publicKeyTypeNode()),
            variablePdaSeedNode(
              "validatorVote",
              publicKeyTypeNode(),
              "Vote PDA of the validator",
            ),
          ],
        },
        {
          name: "voteOverrideCache",
          docs: [
            "Votes of stake accounts which came before the vote of their validator",
          ],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "vote_override_cache"),
            variablePdaSeedNode("proposal", publicKeyTypeNode()),
            variablePdaSeedNode(
              "validatorVote",
              publicKeyTypeNode(),
              "Vote PDA of the validator",
            ),
          ],
        },
      ],
    }),
    updateAccountsVisitor({
      globalConfig: { pda: pdaLinkNode("globalConfig") },
      proposal: { pda: pdaLinkNode("proposal") },
      proposalIndex: { pda: pdaLinkNode("proposalIndex") },
      support: { pda: pdaLinkNode("support") },
      vote: { pda: pdaLinkNode("vote") },
      voteOverride: { pda: pdaLinkNode("voteOverride") },
      voteOverrideCache: { pda: pdaLinkNode("voteOverrideCache") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "globalConfig",
        defaultValue: pdaValueNode(pdaLinkNode("globalConfig")),
      },
      {
        account: "proposalIndex",
        defaultValue: pdaValueNode(pdaLinkNode("proposalIndex")),
      },
      {
        account: "proposal",
        instruction: "createProposal",
        defaultValue: pdaValueNode(pdaLinkNode("proposal")),
      },
      {
        account: "support",
        defaultValue: pdaValueNode(pdaLinkNode("support")),
      },
      { account: "vote", defaultValue: pdaValueNode(pdaLinkNode("vote")) },
      {
        account: "validatorVote",
        defaultValue: pdaValueNode(pdaLinkNode("vote")),
      },
      {
        account: "voteOverride",
        defaultValue: pdaValueNode(pdaLinkNode("voteOverride")),
      },
      {
        account: "voteOverrideCache",
        defaultValue: pdaValueNode(pdaLinkNode("voteOverrideCache")),
      },
      {
        account: "voteOverrideCache",
        instruction: "castVote",
        defaultValue: pdaValueNode(pdaLinkNode("voteOverrideCache"), [
          pdaSeedValueNode("proposal", accountValueNode("proposal")),
          pdaSeedValueNode("validatorVote", accountValueNode("vote")),
        ]),
      },
    ]),
  ],
});
