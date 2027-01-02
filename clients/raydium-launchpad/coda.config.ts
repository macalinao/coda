import {
  accountValueNode,
  addPdasVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  numberTypeNode,
  pdaLinkNode,
  pdaSeedValueNode,
  pdaValueNode,
  programIdValueNode,
  publicKeyTypeNode,
  setInstructionAccountDefaultValuesVisitor,
  updateAccountsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/raydium-launchpad",
  },
  visitors: [
    addPdasVisitor({
      raydiumLaunchpad: [
        {
          name: "authority",
          docs: ["Owner of the vaults of every pool"],
          seeds: [constantPdaSeedNodeFromString("utf8", "vault_auth_seed")],
        },
        {
          name: "globalConfig",
          docs: ["Settings of a kind of pool"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "global_config"),
            variablePdaSeedNode("quoteTokenMint", publicKeyTypeNode()),
            variablePdaSeedNode("curveType", numberTypeNode("u8")),
            variablePdaSeedNode("index", numberTypeNode("u16")),
          ],
        },
        {
          name: "platformConfig",
          docs: ["Settings of a platform which launches tokens"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "platform_config"),
            variablePdaSeedNode("platformAdmin", publicKeyTypeNode()),
          ],
        },
        {
          name: "platformAllowConfig",
          docs: ["Permission of a platform to use a global config"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "platform_allow_config"),
            variablePdaSeedNode("platformConfig", publicKeyTypeNode()),
            variablePdaSeedNode("globalConfig", publicKeyTypeNode()),
          ],
        },
        {
          name: "platformCurveRule",
          docs: ["Limits of a platform for the curves of its pools"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "platform_curve_rule"),
            variablePdaSeedNode("platformConfig", publicKeyTypeNode()),
            variablePdaSeedNode("globalConfig", publicKeyTypeNode()),
          ],
        },
        {
          name: "poolState",
          docs: ["Bonding curve of a token"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "pool"),
            variablePdaSeedNode("baseMint", publicKeyTypeNode()),
            variablePdaSeedNode("quoteMint", publicKeyTypeNode()),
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
          name: "vestingRecord",
          docs: ["Vested tokens of a beneficiary"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "pool_vesting"),
            variablePdaSeedNode("poolState", publicKeyTypeNode()),
            variablePdaSeedNode("beneficiary", publicKeyTypeNode()),
          ],
        },
        {
          name: "creatorFeeVault",
          docs: ["Token account with the fees of a creator"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "creator_fee_vault_seed"),
            variablePdaSeedNode("creator", publicKeyTypeNode()),
            variablePdaSeedNode("quoteMint", publicKeyTypeNode()),
          ],
        },
        {
          name: "creatorFeeVaultAuthority",
          docs: ["Owner of the creator fee vaults"],
          seeds: [
            constantPdaSeedNodeFromString(
              "utf8",
              "creator_fee_vault_auth_seed",
            ),
          ],
        },
        {
          name: "platformFeeVault",
          docs: ["Token account with the fees of a platform"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "platform_fee_vault_seed"),
            variablePdaSeedNode("platformConfig", publicKeyTypeNode()),
            variablePdaSeedNode("quoteMint", publicKeyTypeNode()),
          ],
        },
        {
          name: "platformFeeVaultAuthority",
          docs: ["Owner of the platform fee vaults"],
          seeds: [
            constantPdaSeedNodeFromString(
              "utf8",
              "platform_fee_vault_auth_seed",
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
    updateAccountsVisitor({
      globalConfig: { pda: pdaLinkNode("globalConfig") },
      platformConfig: { pda: pdaLinkNode("platformConfig") },
      platformAllowConfig: { pda: pdaLinkNode("platformAllowConfig") },
      platformCurveRule: { pda: pdaLinkNode("platformCurveRule") },
      poolState: { pda: pdaLinkNode("poolState") },
      vestingRecord: { pda: pdaLinkNode("vestingRecord") },
    }),
    setInstructionAccountDefaultValuesVisitor([
      { account: "program", defaultValue: programIdValueNode() },
      {
        account: "authority",
        defaultValue: pdaValueNode(pdaLinkNode("authority")),
      },
      {
        account: "globalConfig",
        instruction: "createConfig",
        defaultValue: pdaValueNode(pdaLinkNode("globalConfig")),
      },
      {
        account: "platformConfig",
        defaultValue: pdaValueNode(pdaLinkNode("platformConfig")),
      },
      {
        account: "platformAllowConfig",
        defaultValue: pdaValueNode(pdaLinkNode("platformAllowConfig")),
      },
      {
        account: "platformCurveRule",
        defaultValue: pdaValueNode(pdaLinkNode("platformCurveRule")),
      },
      {
        account: "poolState",
        defaultValue: pdaValueNode(pdaLinkNode("poolState")),
      },
      {
        account: "baseVault",
        defaultValue: pdaValueNode(pdaLinkNode("poolVault"), [
          pdaSeedValueNode("poolState", accountValueNode("poolState")),
          pdaSeedValueNode("tokenMint", accountValueNode("baseMint")),
        ]),
      },
      {
        account: "quoteVault",
        defaultValue: pdaValueNode(pdaLinkNode("poolVault"), [
          pdaSeedValueNode("poolState", accountValueNode("poolState")),
          pdaSeedValueNode("tokenMint", accountValueNode("quoteMint")),
        ]),
      },
      {
        account: "baseVault",
        instruction: "claimVestedToken",
        defaultValue: pdaValueNode(pdaLinkNode("poolVault"), [
          pdaSeedValueNode("poolState", accountValueNode("poolState")),
          pdaSeedValueNode("tokenMint", accountValueNode("baseTokenMint")),
        ]),
      },
      {
        account: "vestingRecord",
        defaultValue: pdaValueNode(pdaLinkNode("vestingRecord")),
      },
      {
        account: "platformVestingRecord",
        defaultValue: pdaValueNode(pdaLinkNode("vestingRecord")),
      },
      {
        account: "creatorFeeVault",
        defaultValue: pdaValueNode(pdaLinkNode("creatorFeeVault")),
      },
      {
        account: "platformFeeVault",
        defaultValue: pdaValueNode(pdaLinkNode("platformFeeVault")),
      },
      {
        account: "feeVaultAuthority",
        instruction: "claimCreatorFee",
        defaultValue: pdaValueNode(pdaLinkNode("creatorFeeVaultAuthority")),
      },
      {
        account: "feeVaultAuthority",
        instruction: "claimPlatformFeeFromVault",
        defaultValue: pdaValueNode(pdaLinkNode("platformFeeVaultAuthority")),
      },
      {
        account: "eventAuthority",
        defaultValue: pdaValueNode(pdaLinkNode("eventAuthority")),
      },
    ]),
  ],
});
