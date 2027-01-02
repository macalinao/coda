import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  pdaLinkNode,
  pdaValueNode,
  publicKeyTypeNode,
  publicKeyValueNode,
  setInstructionAccountDefaultValuesVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/marinade",
  },
  visitors: [
    // The IDL does not have the address of the program.
    updateProgramsVisitor({
      marinadeFinance: {
        name: "marinade",
        publicKey: "MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD",
      },
    }),
    addPdasVisitor({
      marinade: [
        {
          name: "reserve",
          docs: ["SOL which is not staked yet"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "reserve"),
          ],
        },
        {
          name: "msolMintAuthority",
          docs: ["Mint authority of mSOL"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "st_mint"),
          ],
        },
        {
          name: "lpMintAuthority",
          docs: ["Mint authority of the LP token"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "liq_mint"),
          ],
        },
        {
          name: "liqPoolSolLeg",
          docs: ["SOL in the liquidity pool"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "liq_sol"),
          ],
        },
        {
          name: "liqPoolMsolLegAuthority",
          docs: ["Owner of the mSOL in the liquidity pool"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "liq_st_sol_authority"),
          ],
        },
        {
          name: "stakeDepositAuthority",
          docs: ["Staker of the stake accounts"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "deposit"),
          ],
        },
        {
          name: "stakeWithdrawAuthority",
          docs: ["Withdrawer of the stake accounts"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "withdraw"),
          ],
        },
        {
          name: "duplicationFlag",
          docs: ["Exists if a validator is in the list of validators"],
          seeds: [
            variablePdaSeedNode("state", publicKeyTypeNode()),
            constantPdaSeedNodeFromString("utf8", "unique_validator"),
            variablePdaSeedNode("validatorVote", publicKeyTypeNode()),
          ],
        },
      ],
    }),
    setInstructionAccountDefaultValuesVisitor([
      ...Object.entries({
        clock: "SysvarC1ock11111111111111111111111111111111",
        epochSchedule: "SysvarEpochSchedu1e111111111111111111111111",
        stakeConfig: "StakeConfig11111111111111111111111111111111",
        stakeHistory: "SysvarStakeHistory1111111111111111111111111",
        stakeProgram: "Stake11111111111111111111111111111111111111",
      }).map(([account, address]) => ({
        account,
        defaultValue: publicKeyValueNode(address, account),
      })),
      {
        account: "reservePda",
        defaultValue: pdaValueNode(pdaLinkNode("reserve")),
      },
      {
        account: "msolMintAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("msolMintAuthority")),
      },
      {
        account: "lpMintAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("lpMintAuthority")),
      },
      {
        account: "liqPoolSolLegPda",
        defaultValue: pdaValueNode(pdaLinkNode("liqPoolSolLeg")),
      },
      {
        account: "solLegPda",
        defaultValue: pdaValueNode(pdaLinkNode("liqPoolSolLeg")),
      },
      {
        account: "liqPoolMsolLegAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("liqPoolMsolLegAuthority")),
      },
      {
        account: "stakeDepositAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("stakeDepositAuthority")),
      },
      {
        account: "stakeWithdrawAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("stakeWithdrawAuthority")),
      },
      {
        account: "duplicationFlag",
        defaultValue: pdaValueNode(pdaLinkNode("duplicationFlag")),
      },
    ]),
  ],
});
