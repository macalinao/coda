import {
  accountValueNode,
  addPdasVisitor,
  assertIsNode,
  bottomUpTransformerVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  numberTypeNode,
  pdaLinkNode,
  pdaSeedValueNode,
  pdaValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  updateAccountsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/raydium-cp-swap",
  },
  visitors: [
    // The IDL derives `permission` from accounts with different names. Codama
    // would resolve links to the PDA to one of those instead of the one below.
    bottomUpTransformerVisitor([
      {
        select: "[instructionAccountNode]permission",
        transform: (node) => {
          assertIsNode(node, "instructionAccountNode");
          const { defaultValue: _, ...account } = node;
          return account;
        },
      },
    ]),
    addPdasVisitor({
      raydiumCpSwap: [
        {
          name: "authority",
          docs: [
            "Owner of the vaults, and mint authority of the LP tokens, of every pool",
          ],
          seeds: [
            constantPdaSeedNodeFromString(
              "utf8",
              "vault_and_lp_mint_auth_seed",
            ),
          ],
        },
        {
          name: "ammConfig",
          docs: ["Fees of a kind of pool"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "amm_config"),
            variablePdaSeedNode("index", numberTypeNode("u16", "be")),
          ],
        },
        {
          name: "poolState",
          docs: [
            "Pool of two tokens with the standard address. A pool can also have any other address, if it signs its creation",
          ],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "pool"),
            variablePdaSeedNode("ammConfig", publicKeyTypeNode()),
            variablePdaSeedNode(
              "token0Mint",
              publicKeyTypeNode(),
              "Mint with the lower address",
            ),
            variablePdaSeedNode(
              "token1Mint",
              publicKeyTypeNode(),
              "Mint with the higher address",
            ),
          ],
        },
        {
          name: "lpMint",
          docs: ["Mint of the LP tokens of a pool"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "pool_lp_mint"),
            variablePdaSeedNode("poolState", publicKeyTypeNode()),
          ],
        },
        {
          name: "poolVault",
          docs: ["Token account of a pool"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "pool_vault"),
            variablePdaSeedNode("poolState", publicKeyTypeNode()),
            variablePdaSeedNode("tokenMint", publicKeyTypeNode()),
          ],
        },
        {
          name: "observationState",
          docs: ["Price history of a pool"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "observation"),
            variablePdaSeedNode("poolState", publicKeyTypeNode()),
          ],
        },
        {
          name: "permission",
          docs: ["Permission to create pools on behalf of others"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "permission"),
            variablePdaSeedNode("permissionAuthority", publicKeyTypeNode()),
          ],
        },
        {
          name: "supportMintAssociated",
          docs: ["Permission to create pools with an SPL Token 2022 mint"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "support_mint"),
            variablePdaSeedNode("tokenMint", publicKeyTypeNode()),
          ],
        },
        {
          name: "creatorFeeShare",
          docs: ["Share of the creator fees which a creator gets"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "creator_fee_share"),
            variablePdaSeedNode("creator", publicKeyTypeNode()),
            variablePdaSeedNode("ammConfig", publicKeyTypeNode()),
          ],
        },
      ],
    }),
    updateAccountsVisitor({
      ammConfig: { pda: pdaLinkNode("ammConfig") },
      poolState: { pda: pdaLinkNode("poolState") },
      observationState: { pda: pdaLinkNode("observationState") },
      permission: { pda: pdaLinkNode("permission") },
      supportMintAssociated: { pda: pdaLinkNode("supportMintAssociated") },
      creatorFeeShare: { pda: pdaLinkNode("creatorFeeShare") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "authority",
        instruction: "collectCreatorFee",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "collectCreatorFeePermissionless",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "collectExcessLamports",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "collectFundFee",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "collectProtocolFee",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "deposit",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "initialize",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "initializeV2",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "initializeWithPermission",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "swapBaseInput",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "swapBaseOutput",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "authority",
        instruction: "withdraw",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "ammConfig",
        instruction: "createAmmConfig",
        defaultValue: pdaValueNode(pdaLinkNode("ammConfig")),
      },
      {
        account: "poolState",
        instruction: "initialize",
        defaultValue: pdaValueNode(pdaLinkNode("poolState")),
      },
      {
        account: "poolState",
        instruction: "initializeV2",
        defaultValue: pdaValueNode(pdaLinkNode("poolState")),
      },
      {
        account: "poolState",
        instruction: "initializeWithPermission",
        defaultValue: pdaValueNode(pdaLinkNode("poolState")),
      },
      { account: "lpMint", defaultValue: pdaValueNode(pdaLinkNode("lpMint")) },
      {
        account: "token0Vault",
        defaultValue: pdaValueNode(pdaLinkNode("poolVault"), [
          pdaSeedValueNode("poolState", accountValueNode("poolState")),
          pdaSeedValueNode("tokenMint", accountValueNode("token0Mint")),
        ]),
      },
      {
        account: "token1Vault",
        defaultValue: pdaValueNode(pdaLinkNode("poolVault"), [
          pdaSeedValueNode("poolState", accountValueNode("poolState")),
          pdaSeedValueNode("tokenMint", accountValueNode("token1Mint")),
        ]),
      },
      {
        account: "observationState",
        defaultValue: pdaValueNode(pdaLinkNode("observationState")),
      },
      {
        account: "permission",
        defaultValue: pdaValueNode(pdaLinkNode("permission")),
      },
      {
        account: "permission",
        instruction: "initializeWithPermission",
        defaultValue: pdaValueNode(pdaLinkNode("permission"), [
          pdaSeedValueNode("permissionAuthority", accountValueNode("payer")),
        ]),
      },
      {
        account: "supportMintAssociated",
        defaultValue: pdaValueNode(pdaLinkNode("supportMintAssociated")),
      },
      {
        account: "creatorFeeShare",
        defaultValue: pdaValueNode(pdaLinkNode("creatorFeeShare")),
      },
    ]),
  ],
});
