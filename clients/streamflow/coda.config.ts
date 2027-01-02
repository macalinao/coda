import {
  accountNode,
  accountValueNode,
  addNodesVisitor,
  addPdasVisitor,
  booleanTypeNode,
  bytesTypeNode,
  constantPdaSeedNodeFromString,
  defineConfig,
  fixedSizeTypeNode,
  numberTypeNode,
  pdaLinkNode,
  pdaSeedValueNode,
  pdaValueNode,
  publicKeyTypeNode,
  publicKeyValueNode,
  setInstructionAccountDefaultValuesVisitor,
  sizeDiscriminatorNode,
  structFieldTypeNode,
  structTypeNode,
  updateInstructionsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

const PROGRAM_ADDRESS = "strmRqUCoQUgGUan5YhzUZa6KqdzwX5L6FpUxfmKg5m";
const STREAM_SIZE = 1104;

const field = (
  name: string,
  type: Parameters<typeof structFieldTypeNode>[0]["type"],
  docs: string,
) => structFieldTypeNode({ name, type, docs: [docs] });

const bool = booleanTypeNode();
const bytes = (size: number) => fixedSizeTypeNode(bytesTypeNode(), size);
const f32 = numberTypeNode("f32");
const publicKey = publicKeyTypeNode();
const u8 = numberTypeNode("u8");
const u32 = numberTypeNode("u32");
const u64 = numberTypeNode("u64");

// The IDL does not mention any account. This is `Contract` of streamflow-sdk.
const stream = accountNode({
  name: "stream",
  docs: [
    "Terms and state of a stream, which the instructions call its metadata.",
    "Timestamps are in seconds, and 0 if they do not apply.",
  ],
  size: STREAM_SIZE,
  discriminators: [sizeDiscriminatorNode(STREAM_SIZE)],
  data: structTypeNode([
    field("magic", u64, "Magic bytes"),
    field("version", u8, "Version of the program"),
    field("createdAt", u64, "When the stream was created"),
    field("amountWithdrawn", u64, "Amount which the recipient withdrew"),
    field("canceledAt", u64, "When the stream was canceled"),
    field("endTime", u64, "When everything is unlocked"),
    field("lastWithdrawnAt", u64, "When the recipient last withdrew"),
    field("sender", publicKey, "Creator of the stream"),
    field("senderTokens", publicKey, "Token account of the sender"),
    field("recipient", publicKey, "Who receives the tokens"),
    field("recipientTokens", publicKey, "Token account of the recipient"),
    field("mint", publicKey, "Mint of the tokens"),
    field("escrowTokens", publicKey, "Token account with the locked tokens"),
    field("streamflowTreasury", publicKey, "Who receives the protocol fee"),
    field(
      "streamflowTreasuryTokens",
      publicKey,
      "Token account of the treasury",
    ),
    field("streamflowFeeTotal", u64, "Total protocol fee"),
    field("streamflowFeeWithdrawn", u64, "Protocol fee paid so far"),
    field("streamflowFeePercent", f32, "Protocol fee, in percent"),
    field("partner", publicKey, "Who receives the partner fee"),
    field("partnerTokens", publicKey, "Token account of the partner"),
    field("partnerFeeTotal", u64, "Total partner fee"),
    field("partnerFeeWithdrawn", u64, "Partner fee paid so far"),
    field("partnerFeePercent", f32, "Partner fee, in percent"),
    field("startTime", u64, "When the tokens start to unlock"),
    field("netAmountDeposited", u64, "Amount deposited, without fees"),
    field("period", u64, "Seconds between two unlocks"),
    field("amountPerPeriod", u64, "Amount which unlocks in each period"),
    field("cliff", u64, "When the cliff amount unlocks"),
    field("cliffAmount", u64, "Amount which unlocks at the cliff"),
    field("cancelableBySender", bool, "Whether the sender can cancel it"),
    field("cancelableByRecipient", bool, "Whether the recipient can cancel it"),
    field("automaticWithdrawal", bool, "Whether tokens are sent automatically"),
    field("transferableBySender", bool, "Whether the sender can transfer it"),
    field(
      "transferableByRecipient",
      bool,
      "Whether the recipient can transfer it",
    ),
    field("canTopup", bool, "Whether the sender can add tokens"),
    field("streamName", bytes(64), "Name in UTF-8, padded with zeros"),
    field("withdrawFrequency", u64, "Seconds between automatic withdrawals"),
    field("ghost", u32, "Unused"),
    field("pausable", bool, "Whether the sender can pause it"),
    field(
      "canUpdateRate",
      bool,
      "Whether the sender can change the amount per period",
    ),
    field("ghost2", u32, "Unused"),
    field("isPda", bool, "Whether the address of the stream is a PDA"),
    field("nonce", u32, "Nonce of the address, if it is a PDA"),
    field("createParamsPadding", bytes(121), "Reserved"),
    field("closed", bool, "Whether the stream is closed"),
    field("currentPauseStart", u64, "When the current pause started"),
    field("pauseCumulative", u64, "Seconds of all the previous pauses"),
    field("lastRateChangeTime", u64, "When the amount per period changed"),
    field(
      "fundsUnlockedAtLastRateChange",
      u64,
      "Amount unlocked before the last change, without the cliff amount",
    ),
    field("creationFee", u32, "Fee for the creation, in lamports"),
    field("creationFeeClaimed", bool, "Whether the creation fee was claimed"),
    field(
      "autoClaimFee",
      u32,
      "Fee for the automatic withdrawals, in lamports",
    ),
    field(
      "autoClaimFeeClaimed",
      bool,
      "Whether the fee for the automatic withdrawals was claimed",
    ),
    field(
      "oldMetadata",
      publicKey,
      "Previous address of the stream, from which its escrow is derived. Zero if it never moved",
    ),
    field("payer", publicKey, "Who paid for the creation"),
    field("bump", u8, "Bump of the address, if it is a PDA"),
  ]),
});

const streamPda = pdaLinkNode("stream");

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/streamflow",
  },
  visitors: [
    // The IDL calls the program `timelock`, and does not have its address.
    updateProgramsVisitor({
      timelock: { name: "streamflow", publicKey: PROGRAM_ADDRESS },
    }),
    // The program writes to these accounts, unlike its outdated IDL says.
    updateInstructionsVisitor({
      cancel: { accounts: { mint: { isWritable: true } } },
      withdraw: {
        accounts: {
          authority: { isWritable: true },
          mint: { isWritable: true },
        },
      },
    }),
    addNodesVisitor({ streamflow: { accounts: [stream] } }),
    addPdasVisitor({
      streamflow: [
        {
          name: "escrowTokens",
          docs: ["Token account with the locked tokens of a stream"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "strm"),
            variablePdaSeedNode(
              "metadata",
              publicKey,
              "Address of the stream, or `oldMetadata` if that is set",
            ),
          ],
        },
        {
          name: "stream",
          docs: ["Stream which one of the V2 instructions created"],
          seeds: [
            constantPdaSeedNodeFromString("utf8", "strm-met"),
            variablePdaSeedNode("mint", publicKey),
            variablePdaSeedNode(
              "payer",
              publicKey,
              "Payer of the creation, which is the sender if there is no other",
            ),
            variablePdaSeedNode("nonce", numberTypeNode("u32", "be")),
          ],
        },
      ],
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "escrowTokens",
        defaultValue: pdaValueNode(pdaLinkNode("escrowTokens")),
      },
      ...["createV2", "createUncheckedV2"].map((instruction) => ({
        account: "metadata",
        instruction,
        defaultValue: pdaValueNode(streamPda, [
          pdaSeedValueNode("payer", accountValueNode("sender")),
        ]),
      })),
      {
        account: "metadata",
        instruction: "createUncheckedWithPayerV2",
        defaultValue: pdaValueNode(streamPda),
      },
      {
        account: "streamflowTreasury",
        defaultValue: publicKeyValueNode(
          "5SEpbdjFK5FxwTvfsGMXVQTD2v4M2c5tyRTxhdsPkgDw",
          "streamflowTreasury",
        ),
      },
      {
        account: "withdrawor",
        defaultValue: publicKeyValueNode(
          "wdrwhnCv4pzW8beKsbPa4S2UDZrXenjg16KJdKSpb5u",
          "withdrawor",
        ),
      },
      {
        account: "feeOracle",
        defaultValue: publicKeyValueNode(
          "B743wFVk2pCYhV91cn287e1xY7f1vt4gdY48hhNiuQmT",
          "feeOracle",
        ),
      },
      {
        account: "timelockProgram",
        defaultValue: publicKeyValueNode(PROGRAM_ADDRESS, "streamflow"),
      },
    ]),
  ],
});
