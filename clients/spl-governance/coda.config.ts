import {
  accountValueNode,
  addPdasVisitor,
  bottomUpTransformerVisitor,
  constantPdaSeedNodeFromString,
  defineConfig,
  definedTypeLinkNode,
  enumValueNode,
  instructionNode,
  isNode,
  numberTypeNode,
  pdaLinkNode,
  pdaSeedValueNode,
  pdaValueNode,
  publicKeyTypeNode,
  SYSTEM_PROGRAM_VALUE_NODE,
  setAccountDiscriminatorFromFieldVisitor,
  setInstructionAccountDefaultValuesVisitor,
  stringTypeNode,
  updateAccountsVisitor,
  updateInstructionsVisitor,
  variablePdaSeedNode,
} from "@macalinao/coda";

// The program reads its optional accounts positionally: an optional account
// which is not used must be left out. Anchor's convention of passing the program
// ID in its place shifts every account after it, and fails (for example) when
// creating a realm without a council. The official SDK also removes them:
// https://github.com/Mythic-Project/governance-sdk/blob/main/src/ix_filter.ts
const omitUnusedOptionalAccountsVisitor = bottomUpTransformerVisitor([
  {
    select: "[instructionNode]",
    transform: (node) =>
      isNode(node, "instructionNode")
        ? instructionNode({ ...node, optionalAccountStrategy: "omitted" })
        : node,
  },
]);

// Codama defaults every account named like a token program to the SPL Token
// program, but this one may only be passed along with a council mint.
const removeCouncilTokenProgramDefaultVisitor = updateInstructionsVisitor({
  createRealm: { accounts: { councilTokenProgram: { defaultValue: null } } },
});

// PDAs are based on the original SPL Governance SDK:
// https://raw.githubusercontent.com/Mythic-Project/governance-sdk/refs/heads/main/src/pda.ts
// and, for the ones it does not have, on the source of the program:
// https://github.com/Mythic-Project/spl-governance-v3.1.7/tree/main/governance/program/src/state
const addCustomPDAsVisitor = addPdasVisitor({
  splGovernance: [
    // Realm
    {
      name: "realm",
      docs: ["Realm account identified by its name"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("name", stringTypeNode("utf8")),
      ],
    },
    // Community Token Holding
    {
      name: "communityTokenHolding",
      docs: ["Community token holding account of a realm"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("realm", publicKeyTypeNode()),
        variablePdaSeedNode("communityMint", publicKeyTypeNode()),
      ],
    },
    // Council Token Holding
    {
      name: "councilTokenHolding",
      docs: ["Council token holding account of a realm"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("realm", publicKeyTypeNode()),
        variablePdaSeedNode("councilMint", publicKeyTypeNode()),
      ],
    },
    // Realm Config
    {
      name: "realmConfig",
      docs: ["Configuration of a realm"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "realm-config"),
        variablePdaSeedNode("realm", publicKeyTypeNode()),
      ],
    },
    // Token Owner Record
    {
      name: "tokenOwnerRecord",
      docs: ["Token owner's record within a realm"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("realm", publicKeyTypeNode()),
        variablePdaSeedNode("governingTokenMint", publicKeyTypeNode()),
        variablePdaSeedNode("governingTokenOwner", publicKeyTypeNode()),
      ],
    },
    // Governing Token Holding
    {
      name: "governingTokenHolding",
      docs: ["Governing token holding account"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("realm", publicKeyTypeNode()),
        variablePdaSeedNode("governingTokenMint", publicKeyTypeNode()),
      ],
    },
    // Governance
    {
      name: "governance",
      docs: ["Governance account within a realm"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "account-governance"),
        variablePdaSeedNode("realm", publicKeyTypeNode()),
        variablePdaSeedNode("seed", publicKeyTypeNode()),
      ],
    },
    // Native Treasury
    {
      name: "nativeTreasury",
      docs: ["Governance's native SOL treasury account"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "native-treasury"),
        variablePdaSeedNode("governance", publicKeyTypeNode()),
      ],
    },
    // Proposal
    {
      name: "proposal",
      docs: ["Governance proposal"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("governance", publicKeyTypeNode()),
        variablePdaSeedNode("governingTokenMint", publicKeyTypeNode()),
        variablePdaSeedNode("proposalSeed", publicKeyTypeNode()),
      ],
    },
    // Proposal Deposit
    {
      name: "proposalDeposit",
      docs: ["Proposal deposit made by a specific payer"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "proposal-deposit"),
        variablePdaSeedNode("proposal", publicKeyTypeNode()),
        variablePdaSeedNode("depositPayer", publicKeyTypeNode()),
      ],
    },
    // Signatory Record
    {
      name: "signatoryRecord",
      docs: ["Signatory's record on a proposal"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("proposal", publicKeyTypeNode()),
        variablePdaSeedNode("signatory", publicKeyTypeNode()),
      ],
    },
    // Proposal Transaction
    {
      name: "proposalTransaction",
      docs: ["Transaction within a proposal option"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("proposal", publicKeyTypeNode()),
        variablePdaSeedNode("optionIndex", numberTypeNode("u8")),
        variablePdaSeedNode("index", numberTypeNode("u16")),
      ],
    },
    // Vote Record
    {
      name: "voteRecord",
      docs: ["Vote record on a proposal"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "governance"),
        variablePdaSeedNode("proposal", publicKeyTypeNode()),
        variablePdaSeedNode("tokenOwnerRecord", publicKeyTypeNode()),
      ],
    },
    // Required Signatory
    {
      name: "requiredSignatory",
      docs: ["Required signatory on a governance"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "required-signatory"),
        variablePdaSeedNode("governance", publicKeyTypeNode()),
        variablePdaSeedNode("signatory", publicKeyTypeNode()),
      ],
    },
    // Proposal Versioned Transaction
    {
      name: "proposalVersionedTransaction",
      docs: ["Versioned transaction within a proposal option"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "version_transaction"),
        variablePdaSeedNode("proposal", publicKeyTypeNode()),
        variablePdaSeedNode("optionIndex", numberTypeNode("u8")),
        variablePdaSeedNode("transactionIndex", numberTypeNode("u16")),
      ],
    },
    // Proposal Transaction Buffer
    {
      name: "proposalTransactionBuffer",
      docs: ["Buffer to upload the message of a versioned transaction"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "transaction_buffer"),
        variablePdaSeedNode("proposal", publicKeyTypeNode()),
        variablePdaSeedNode("creator", publicKeyTypeNode()),
        variablePdaSeedNode("bufferIndex", numberTypeNode("u8")),
      ],
    },
    // Program Metadata
    {
      name: "programMetadata",
      docs: ["Version of the governance program"],
      seeds: [constantPdaSeedNodeFromString("utf8", "metadata")],
    },
  ],
});

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/spl-governance",
  },
  visitors: [
    omitUnusedOptionalAccountsVisitor,
    removeCouncilTokenProgramDefaultVisitor,
    updateAccountsVisitor({
      // Realm accounts
      realmV1: {
        pda: pdaLinkNode("realm"),
      },
      realmV2: {
        pda: pdaLinkNode("realm"),
      },
      realmConfigAccount: {
        pda: pdaLinkNode("realmConfig"),
      },

      // Governance accounts
      governanceV1: {
        pda: pdaLinkNode("governance"),
      },
      governanceV2: {
        pda: pdaLinkNode("governance"),
      },

      // Proposal accounts
      proposalV1: {
        pda: pdaLinkNode("proposal"),
      },
      proposalV2: {
        pda: pdaLinkNode("proposal"),
      },
      proposalDeposit: {
        pda: pdaLinkNode("proposalDeposit"),
      },
      proposalInstructionV1: {
        pda: pdaLinkNode("proposalTransaction"),
      },
      proposalTransactionV2: {
        pda: pdaLinkNode("proposalTransaction"),
      },
      proposalVersionedTransaction: {
        pda: pdaLinkNode("proposalVersionedTransaction"),
      },
      proposalTransactionBuffer: {
        pda: pdaLinkNode("proposalTransactionBuffer"),
      },

      // Token owner records
      tokenOwnerRecordV1: {
        pda: pdaLinkNode("tokenOwnerRecord"),
      },
      tokenOwnerRecordV2: {
        pda: pdaLinkNode("tokenOwnerRecord"),
      },
      legacyTokenOwnerRecord: {
        pda: pdaLinkNode("tokenOwnerRecord"),
      },

      // Signatory records
      signatoryRecordV1: {
        pda: pdaLinkNode("signatoryRecord"),
      },
      signatoryRecordV2: {
        pda: pdaLinkNode("signatoryRecord"),
      },
      requiredSignatory: {
        pda: pdaLinkNode("requiredSignatory"),
      },

      // Vote records
      voteRecordV1: {
        pda: pdaLinkNode("voteRecord"),
      },
      voteRecordV2: {
        pda: pdaLinkNode("voteRecord"),
      },

      programMetadata: {
        pda: pdaLinkNode("programMetadata"),
      },
    }),

    setInstructionAccountDefaultValuesVisitor([
      {
        account: "systemProgram",
        defaultValue: SYSTEM_PROGRAM_VALUE_NODE,
      },
      // Create token owner record defaults
      {
        account: "tokenOwnerRecord",
        instruction: "createTokenOwnerRecord",
        defaultValue: pdaValueNode(pdaLinkNode("tokenOwnerRecord"), [
          pdaSeedValueNode("realm", accountValueNode("realmAccount")),
          pdaSeedValueNode(
            "governingTokenMint",
            accountValueNode("governingTokenMint"),
          ),
          pdaSeedValueNode(
            "governingTokenOwner",
            accountValueNode("governingTokenOwnerAccount"),
          ),
        ]),
      },
    ]),
    setAccountDiscriminatorFromFieldVisitor({
      // Realm accounts
      realmV1: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "RealmV1",
        ),
      },
      realmV2: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "RealmV2",
        ),
      },
      realmConfigAccount: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "RealmConfig",
        ),
      },

      // Governance accounts
      governanceV1: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "GovernanceV1",
        ),
      },
      governanceV2: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "GovernanceV2",
        ),
      },

      // Token Owner Record accounts
      tokenOwnerRecordV1: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "TokenOwnerRecordV1",
        ),
      },
      tokenOwnerRecordV2: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "TokenOwnerRecordV2",
        ),
      },
      legacyTokenOwnerRecord: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "TokenOwnerRecordV1",
        ),
      },

      // Proposal accounts
      proposalV1: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProposalV1",
        ),
      },
      proposalV2: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProposalV2",
        ),
      },
      proposalDeposit: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProposalDeposit",
        ),
      },
      proposalInstructionV1: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProposalInstructionV1",
        ),
      },
      proposalTransactionV2: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProposalTransactionV2",
        ),
      },
      proposalVersionedTransaction: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProposalVersionedTransaction",
        ),
      },
      proposalTransactionBuffer: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProposalTransactionBuffer",
        ),
      },

      // Signatory Record accounts
      signatoryRecordV1: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "SignatoryRecordV1",
        ),
      },
      signatoryRecordV2: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "SignatoryRecordV2",
        ),
      },
      requiredSignatory: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "RequiredSignatory",
        ),
      },

      // Vote Record accounts
      voteRecordV1: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "VoteRecordV1",
        ),
      },
      voteRecordV2: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "VoteRecordV2",
        ),
      },

      // Program Metadata
      programMetadata: {
        field: "accountType",
        value: enumValueNode(
          definedTypeLinkNode("governanceAccountType"),
          "ProgramMetadata",
        ),
      },
    }),
    addCustomPDAsVisitor,
  ],
});
