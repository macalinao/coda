import {
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  pdaLinkNode,
  pdaValueNode,
  publicKeyTypeNode,
  publicKeyValueNode,
  setInstructionAccountDefaultValuesVisitor,
  updateAccountsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/raydium-liquidity-locking",
  },
  visitors: [
    // The IDL does not have the address of the program.
    updateProgramsVisitor({
      raydiumLiquidityLocking: {
        publicKey: "LockrWmn6K5twhz3y9w1dQERbmgSaRkfnTeTKbpofwE",
      },
    }),
    addPdasVisitor({
      raydiumLiquidityLocking: [
        {
          name: "cpAuthority",
          docs: ["Owner of the locked LP tokens"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "lock_cp_authority_seed"),
          ],
        },
        {
          name: "clmmAuthority",
          docs: ["Owner of the locked positions"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "program_authority_seed"),
          ],
        },
        {
          name: "lockedClmmPosition",
          docs: ["Locked position of the concentrated liquidity AMM"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "locked_position"),
            variablePdaSeedNode(
              "feeNftMint",
              publicKeyTypeNode(),
              "Mint of the NFT whose owner collects the fees",
            ),
          ],
        },
        {
          name: "lockedCpLiquidity",
          docs: ["Locked LP tokens of a pool of the constant product AMM"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "locked_liquidity"),
            variablePdaSeedNode(
              "feeNftMint",
              publicKeyTypeNode(),
              "Mint of the NFT whose owner collects the fees",
            ),
          ],
        },
      ],
    }),
    updateAccountsVisitor({
      lockedClmmPositionState: { pda: pdaLinkNode("lockedClmmPosition") },
      lockedCpLiquidityState: { pda: pdaLinkNode("lockedCpLiquidity") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      ...Object.entries({
        clmmProgram: "CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK",
        cpAuthority: "GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL",
        cpSwapProgram: "CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C",
        metadataProgram: "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s",
        tokenProgram2022: "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
      }).map(([account, address]) => ({
        account,
        defaultValue: publicKeyValueNode(address, account),
      })),
      ...["lockClmmPosition", "collectClmmFeesAndRewards"].map(
        (instruction) => ({
          account: "authority",
          instruction,
          defaultValue: pdaValueNode(pdaLinkNode("clmmAuthority")),
        }),
      ),
      ...["lockCpLiquidity", "collectCpFees"].map((instruction) => ({
        account: "authority",
        instruction,
        defaultValue: pdaValueNode(pdaLinkNode("cpAuthority")),
      })),
      {
        account: "lockedPosition",
        instruction: "lockClmmPosition",
        defaultValue: pdaValueNode(pdaLinkNode("lockedClmmPosition")),
      },
      {
        account: "lockedLiquidity",
        instruction: "lockCpLiquidity",
        defaultValue: pdaValueNode(pdaLinkNode("lockedCpLiquidity")),
      },
    ]),
  ],
});
