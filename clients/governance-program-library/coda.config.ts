import type {
  AccountNode,
  DefinedTypeNode,
  ErrorNode,
  InstructionAccountDefaultRule,
  Node,
  PdaNode,
  PdaSeedValueNode,
  ProgramNode,
  Visitor,
} from "@macalinao/coda";
import {
  accountNode,
  accountValueNode,
  addPdasVisitor,
  argumentValueNode,
  associatedTokenAccountValueNode,
  bottomUpTransformerVisitor,
  bytesTypeNode,
  bytesValueNode,
  constantPdaSeedNodeFromString,
  defineConfig,
  errorNode,
  fieldDiscriminatorNode,
  fixedSizeTypeNode,
  getAllPrograms,
  isNode,
  pascalCase,
  pdaLinkNode,
  pdaNode,
  pdaSeedValueNode,
  pdaValueNode,
  programNode,
  publicKeyTypeNode,
  rootNode,
  rootNodeVisitor,
  setInstructionAccountDefaultValuesVisitor,
  structFieldTypeNode,
  structTypeNode,
  SYSVAR_INSTRUCTIONS_VALUE_NODE,
  updateAccountsVisitor,
  updateDefinedTypesVisitor,
  updateInstructionsVisitor,
  updateProgramsVisitor,
  variablePdaSeedNode,
  visit,
} from "@macalinao/coda";

// The files in idls/ are verbatim copies of their sources (see README.md).
// Everything those IDLs leave out or that several of them define under the same
// name is handled here. Seeds, discriminators, and errors were taken from the
// Rust sources in
// https://github.com/Mythic-Project/governance-program-library (commit 1abc9987)
// and, for the gateway plugin,
// https://github.com/solana-labs/governance-program-library (commit c7a49fa2).

// ---------------------------------------------------------------------------
// Gaps in the IDLs
// ---------------------------------------------------------------------------

// Anchor IDLs older than 0.30 do not carry their program's address.
const setProgramAddressesVisitor = updateProgramsVisitor({
  bonkPlugin: { publicKey: "EoKpGErCsD4UEbbY6LX4MLWBUjmoAxqKdU4fdtLuzK6M" },
  tokenVoter: { publicKey: "HA99cuBQCCzZu1zuHN2qBxo2FBo1cxNLwKkdt6Prhy8v" },
});

// Vote records are created through remaining accounts, so Anchor does not see
// them and leaves them out of the IDL.
const voteRecordAccount = ({
  name,
  discriminator,
  mint,
  docs,
}: {
  name: string;
  discriminator: string;
  mint: string;
  docs: string[];
}): AccountNode =>
  accountNode({
    name,
    docs,
    discriminators: [fieldDiscriminatorNode("discriminator")],
    data: structTypeNode([
      structFieldTypeNode({
        name: "discriminator",
        type: fixedSizeTypeNode(bytesTypeNode(), 8),
        defaultValue: bytesValueNode("base16", discriminator),
        defaultValueStrategy: "omitted",
      }),
      structFieldTypeNode({
        name: "proposal",
        docs: ["Proposal which was voted on"],
        type: publicKeyTypeNode(),
      }),
      structFieldTypeNode({
        name: mint,
        docs: ["The NFT which was used for the vote"],
        type: publicKeyTypeNode(),
      }),
      structFieldTypeNode({
        name: "governingTokenOwner",
        docs: ["The voter who cast this vote"],
        type: publicKeyTypeNode(),
      }),
      structFieldTypeNode({
        name: "reserved",
        docs: ["Reserved for future upgrades"],
        type: fixedSizeTypeNode(bytesTypeNode(), 8),
      }),
    ]),
  });

const nftVoteRecord = voteRecordAccount({
  name: "nftVoteRecord",
  // NftVoteRecord::ACCOUNT_DISCRIMINATOR
  discriminator: "8906378bfb7efe63",
  mint: "nftMint",
  docs: ["Record that an NFT has voted on a proposal"],
});

const assetVoteRecord = voteRecordAccount({
  name: "assetVoteRecord",
  // AssetVoteRecord::ACCOUNT_DISCRIMINATOR. The program hardcodes this value,
  // which is not the sha256("account:AssetVoteRecord") its comment claims.
  discriminator: "0ea6bfefba9c8c53",
  mint: "assetMint",
  docs: ["Record that a Metaplex Core asset has voted on a proposal"],
});

// The Anchor version that produced these IDLs dropped the `#[error_code]`
// enums. Anchor numbers them from 6000 in declaration order.
const anchorErrors = (errors: [name: string, message: string][]): ErrorNode[] =>
  errors.map(([name, message], index) =>
    errorNode({
      code: 6000 + index,
      docs: [`${name}: ${message}`],
      message,
      name,
    }),
  );

const GATEWAY_ERRORS = anchorErrors([
  ["InvalidRealmAuthority", "Invalid realm authority"],
  ["InvalidRealmForRegistrar", "Invalid realm for the provided registrar"],
  [
    "InvalidPredecessorTokenOwnerRecord",
    "Invalid TokenOwnerRecord as input voter weight (expecting TokenOwnerRecord V1 or V2)",
  ],
  [
    "InvalidPredecessorVoterWeightRecord",
    "Invalid VoterWeightRecord as input voter weight (expecting VoterWeightRecord)",
  ],
  [
    "InvalidPredecessorVoterWeightRecordRealm",
    "Invalid VoterWeightRecord realm for input voter weight",
  ],
  [
    "InvalidPredecessorVoterWeightRecordGovTokenMint",
    "Invalid VoterWeightRecord governance token mint for input voter weight",
  ],
  [
    "InvalidPredecessorVoterWeightRecordGovTokenOwner",
    "Invalid VoterWeightRecord governance token owner for input voter weight",
  ],
  ["InvalidVoterWeightRecordRealm", "Invalid VoterWeightRecord realm"],
  ["InvalidVoterWeightRecordMint", "Invalid VoterWeightRecord mint"],
  ["InvalidGatewayToken", "Invalid gateway token"],
  [
    "MissingPreviousVoterWeightPlugin",
    "Previous voter weight plugin required but not provided",
  ],
]);

const NFT_VOTER_ERRORS = anchorErrors([
  ["InvalidRealmAuthority", "Invalid Realm Authority"],
  ["InvalidRealmForRegistrar", "Invalid Realm for Registrar"],
  ["InvalidCollectionSize", "Invalid Collection Size"],
  ["InvalidMaxVoterWeightRecordRealm", "Invalid MaxVoterWeightRecord Realm"],
  ["InvalidMaxVoterWeightRecordMint", "Invalid MaxVoterWeightRecord Mint"],
  ["CastVoteIsNotAllowed", "CastVote Is Not Allowed"],
  ["InvalidVoterWeightRecordRealm", "Invalid VoterWeightRecord Realm"],
  ["InvalidVoterWeightRecordMint", "Invalid VoterWeightRecord Mint"],
  [
    "InvalidTokenOwnerForVoterWeightRecord",
    "Invalid TokenOwner for VoterWeightRecord",
  ],
  ["CollectionMustBeVerified", "Collection must be verified"],
  ["VoterDoesNotOwnNft", "Voter does not own NFT"],
  ["CollectionNotFound", "Collection not found"],
  ["MissingMetadataCollection", "Missing Metadata collection"],
  ["TokenMetadataDoesNotMatch", "Token Metadata doesn't match"],
  ["InvalidAccountOwner", "Invalid account owner"],
  ["InvalidTokenMetadataAccount", "Invalid token metadata account"],
  ["DuplicatedNftDetected", "Duplicated NFT detected"],
  ["InvalidNftAmount", "Invalid NFT amount"],
  ["NftAlreadyVoted", "NFT already voted"],
  ["InvalidProposalForNftVoteRecord", "Invalid Proposal for NftVoteRecord"],
  ["InvalidTokenOwnerForNftVoteRecord", "Invalid TokenOwner for NftVoteRecord"],
  ["VoteRecordMustBeWithdrawn", "VoteRecord must be withdrawn"],
  ["InvalidVoteRecordForNftVoteRecord", "Invalid VoteRecord for NftVoteRecord"],
  ["VoterWeightRecordMustBeExpired", "VoterWeightRecord must be expired"],
]);

const QUADRATIC_ERRORS = anchorErrors([
  ["InvalidRealmAuthority", "Invalid realm authority"],
  ["InvalidRealmForRegistrar", "Invalid realm for the provided registrar"],
  [
    "InvalidPredecessorTokenOwnerRecord",
    "Invalid TokenOwnerRecord as input voter weight (expecting TokenOwnerRecord V1 or V2)",
  ],
  [
    "InvalidPredecessorVoterWeightRecord",
    "Invalid VoterWeightRecord as input voter weight (expecting VoterWeightRecord)",
  ],
  [
    "InvalidPredecessorVoterWeightRecordRealm",
    "Invalid VoterWeightRecord realm for input voter weight",
  ],
  [
    "InvalidPredecessorVoterWeightRecordGovTokenMint",
    "Invalid VoterWeightRecord governance token mint for input voter weight",
  ],
  [
    "InvalidPredecessorVoterWeightRecordGovTokenOwner",
    "Invalid VoterWeightRecord governance token owner for input voter weight",
  ],
  ["InvalidVoterWeightRecordRealm", "Invalid VoterWeightRecord realm"],
  ["InvalidVoterWeightRecordMint", "Invalid VoterWeightRecord mint"],
  [
    "MissingPreviousVoterWeightPlugin",
    "Previous voter weight plugin required but not provided",
  ],
]);

const REALM_VOTER_ERRORS = anchorErrors([
  ["InvalidRealmAuthority", "Invalid Realm Authority"],
  ["InvalidRealmForRegistrar", "Invalid Realm for Registrar"],
  ["InvalidVoterWeightRecordRealm", "Invalid VoterWeightRecord Realm"],
  ["InvalidVoterWeightRecordMint", "Invalid VoterWeightRecord Mint"],
  [
    "TokenOwnerRecordFromOwnRealmNotAllowed",
    "TokenOwnerRecord from own realm is not allowed",
  ],
  ["GovernanceProgramNotConfigured", "Governance program not configured"],
  ["GoverningTokenOwnerMustMatch", "Governing TokenOwner must match"],
]);

function getAccount(program: ProgramNode, name: string): AccountNode {
  const account = (program.accounts ?? []).find((a) => a.name === name);
  if (!account) {
    throw new Error(`${program.name} has no ${name} account`);
  }
  return account;
}

// The only constant in the IDLs: an unprefixed address of a third-party program.
const removeConstantsVisitor: Visitor<Node | null, "rootNode"> =
  bottomUpTransformerVisitor([
    { select: "[constantNode]", transform: () => null },
  ]);

const fillIdlGapsVisitor: Visitor<Node | null, "rootNode"> = rootNodeVisitor(
  (root) => {
    const programs = getAllPrograms(root);
    const nftVoter = programs.find((p) => p.name === "nftVoter");
    if (!nftVoter) {
      throw new Error("The nftVoter program is missing");
    }

    const extraAccounts: Record<string, AccountNode[]> = {
      nftVoter: [nftVoteRecord],
      coreVoter: [assetVoteRecord],
      // token-voter stores the records of spl-governance-addin-api through a
      // wrapper Anchor cannot describe. The other plugins redeclare the same
      // layout, so borrow it from one of them.
      tokenVoter: [
        getAccount(nftVoter, "voterWeightRecord"),
        getAccount(nftVoter, "maxVoterWeightRecord"),
      ],
    };
    const extraErrors: Record<string, ErrorNode[]> = {
      gateway: GATEWAY_ERRORS,
      nftVoter: NFT_VOTER_ERRORS,
      quadratic: QUADRATIC_ERRORS,
      realmVoter: REALM_VOTER_ERRORS,
    };

    const [program, ...additionalPrograms] = programs.map((p) =>
      programNode({
        ...p,
        accounts: [...(p.accounts ?? []), ...(extraAccounts[p.name] ?? [])],
        errors: [...(p.errors ?? []), ...(extraErrors[p.name] ?? [])],
      }),
    );
    return rootNode(program, additionalPrograms);
  },
);

// ---------------------------------------------------------------------------
// Name collisions
// ---------------------------------------------------------------------------

// spl-governance-addin-api defines this enum, and every plugin redeclares it.
const SHARED_TYPE = "voterWeightAction";

const prefixed = (program: string, name: string): string =>
  `${program}${pascalCase(name)}`;

/**
 * Prefixes every account, instruction, and defined type with the name of its
 * program, and keeps a single copy of the one type all the programs share.
 *
 * Every plugin has a `registrar`, a `voterWeightRecord`, and a
 * `createRegistrar`. Coda renders all programs into one flat module, so
 * without this the last program would silently overwrite the others.
 */
const prefixNamesVisitor: Visitor<Node | null, "rootNode"> = rootNodeVisitor(
  (root) => {
    const programs = getAllPrograms(root);
    const byProgram = (
      getNames: (program: ProgramNode) => string[],
    ): Record<string, { name: string }> =>
      Object.fromEntries(
        programs.flatMap((program) =>
          getNames(program).map((name) => [
            `${program.name}.${name}`,
            { name: prefixed(program.name, name) },
          ]),
        ),
      );

    let sharedType: DefinedTypeNode | undefined;
    const keepFirstSharedType = bottomUpTransformerVisitor([
      {
        select: `[definedTypeNode]${SHARED_TYPE}`,
        transform: (node) => {
          if (!isNode(node, "definedTypeNode")) {
            return node;
          }
          if (!sharedType) {
            sharedType = node;
            return node;
          }
          if (variantNames(node) !== variantNames(sharedType)) {
            throw new Error(`The programs disagree on ${SHARED_TYPE}`);
          }
          return null;
        },
      },
    ]);

    return [
      keepFirstSharedType,
      updateAccountsVisitor(
        byProgram((p) => (p.accounts ?? []).map((a) => a.name)),
      ),
      updateInstructionsVisitor(
        byProgram((p) => (p.instructions ?? []).map((i) => i.name)),
      ),
      updateDefinedTypesVisitor(
        byProgram((p) =>
          (p.definedTypes ?? [])
            .map((t): string => t.name)
            .filter((name) => name !== SHARED_TYPE),
        ),
      ),
    ].reduce<Node>((node, visitor) => visit(node, visitor) ?? node, root);
  },
);

function variantNames(node: DefinedTypeNode): string {
  return isNode(node.type, "enumTypeNode")
    ? (node.type.variants ?? []).map((v) => v.name).join()
    : "";
}

// ---------------------------------------------------------------------------
// PDAs
// ---------------------------------------------------------------------------

const publicKeySeed = (name: string) =>
  variablePdaSeedNode(name, publicKeyTypeNode());

const registrarPda = (program: string): PdaNode =>
  pdaNode({
    name: prefixed(program, "registrar"),
    docs: ["Plugin configuration for a realm and governing token mint"],
    seeds: [
      constantPdaSeedNodeFromString("utf8", "registrar"),
      publicKeySeed("realm"),
      publicKeySeed("governingTokenMint"),
    ],
  });

const voterWeightRecordPda = (program: string): PdaNode =>
  pdaNode({
    name: prefixed(program, "voterWeightRecord"),
    docs: ["Voter weight the plugin reports to spl-governance for a voter"],
    seeds: [
      constantPdaSeedNodeFromString("utf8", "voter-weight-record"),
      publicKeySeed("realm"),
      publicKeySeed("governingTokenMint"),
      publicKeySeed("governingTokenOwner"),
    ],
  });

const maxVoterWeightRecordPda = (program: string): PdaNode =>
  pdaNode({
    name: prefixed(program, "maxVoterWeightRecord"),
    docs: ["Maximum voter weight the plugin reports to spl-governance"],
    seeds: [
      constantPdaSeedNodeFromString("utf8", "max-voter-weight-record"),
      publicKeySeed("realm"),
      publicKeySeed("governingTokenMint"),
    ],
  });

const voteRecordPda = (program: string, name: string, mint: string): PdaNode =>
  pdaNode({
    name: prefixed(program, name),
    docs: ["Record that stops an NFT from voting twice on a proposal"],
    seeds: [
      constantPdaSeedNodeFromString("utf8", "nft-vote-record"),
      publicKeySeed("proposal"),
      publicKeySeed(mint),
    ],
  });

const PDAS: Record<string, PdaNode[]> = {
  bonkPlugin: [
    registrarPda("bonkPlugin"),
    voterWeightRecordPda("bonkPlugin"),
    pdaNode({
      name: "bonkPluginStakeDepositRecord",
      docs: ["Stake deposits already counted in a voter weight record"],
      seeds: [
        constantPdaSeedNodeFromString("utf8", "stake-deposit-record"),
        publicKeySeed("voterWeightRecord"),
      ],
    }),
  ],
  coreVoter: [
    registrarPda("coreVoter"),
    voterWeightRecordPda("coreVoter"),
    maxVoterWeightRecordPda("coreVoter"),
    voteRecordPda("coreVoter", "assetVoteRecord", "assetMint"),
  ],
  gateway: [registrarPda("gateway"), voterWeightRecordPda("gateway")],
  nftVoter: [
    registrarPda("nftVoter"),
    voterWeightRecordPda("nftVoter"),
    maxVoterWeightRecordPda("nftVoter"),
    voteRecordPda("nftVoter", "nftVoteRecord", "nftMint"),
  ],
  quadratic: [registrarPda("quadratic"), voterWeightRecordPda("quadratic")],
  realmVoter: [
    registrarPda("realmVoter"),
    voterWeightRecordPda("realmVoter"),
    maxVoterWeightRecordPda("realmVoter"),
  ],
  tokenHaver: [registrarPda("tokenHaver"), voterWeightRecordPda("tokenHaver")],
  // token-voter keys its per-voter accounts by registrar, with the registrar
  // ahead of the constant seed.
  tokenVoter: [
    registrarPda("tokenVoter"),
    pdaNode({
      name: "tokenVoterVoter",
      docs: ["Deposits of a voter"],
      seeds: [
        publicKeySeed("registrar"),
        constantPdaSeedNodeFromString("utf8", "voter"),
        publicKeySeed("voterAuthority"),
      ],
    }),
    pdaNode({
      name: "tokenVoterVoterWeightRecord",
      docs: ["Voter weight the plugin reports to spl-governance for a voter"],
      seeds: [
        publicKeySeed("registrar"),
        constantPdaSeedNodeFromString("utf8", "voter-weight-record"),
        publicKeySeed("voterAuthority"),
      ],
    }),
    maxVoterWeightRecordPda("tokenVoter"),
  ],
};

// Every PDA shares its name with the account that lives at it.
const linkAccountPdasVisitor = updateAccountsVisitor(
  Object.fromEntries(
    Object.values(PDAS)
      .flat()
      .map(({ name }) => [name, { pda: pdaLinkNode(name) }]),
  ),
);

// ---------------------------------------------------------------------------
// Instruction account defaults
// ---------------------------------------------------------------------------

/** Derives an instruction's account from its other accounts or arguments. */
const derived = (
  program: string,
  instruction: string,
  account: string,
  seeds: PdaSeedValueNode[],
): InstructionAccountDefaultRule => ({
  account,
  instruction: prefixed(program, instruction),
  defaultValue: pdaValueNode(pdaLinkNode(prefixed(program, account)), seeds),
});

const fromAccount = (seed: string, account = seed): PdaSeedValueNode =>
  pdaSeedValueNode(seed, accountValueNode(account));

const fromArgument = (seed: string): PdaSeedValueNode =>
  pdaSeedValueNode(seed, argumentValueNode(seed));

// The remaining instructions only receive the registrar, which stores the realm
// and mint in its data, so their PDAs have to be passed in.
const derivedAccounts: InstructionAccountDefaultRule[] = [
  ...Object.keys(PDAS).map((program) =>
    derived(program, "createRegistrar", "registrar", [
      fromAccount("realm"),
      fromAccount("governingTokenMint"),
    ]),
  ),
  derived("tokenVoter", "resizeRegistrar", "registrar", [
    fromAccount("realm"),
    fromAccount("governingTokenMint"),
  ]),
  ...["coreVoter", "nftVoter"].map((program) =>
    derived(program, "createVoterWeightRecord", "voterWeightRecord", [
      fromAccount("realm"),
      fromAccount("governingTokenMint", "realmGoverningTokenMint"),
      fromArgument("governingTokenOwner"),
    ]),
  ),
  ...["coreVoter", "nftVoter", "tokenVoter"].map((program) =>
    derived(program, "createMaxVoterWeightRecord", "maxVoterWeightRecord", [
      fromAccount("realm"),
      fromAccount("governingTokenMint", "realmGoverningTokenMint"),
    ]),
  ),
  ...["createVoterWeightRecord", "updateVoterWeightRecord"].map((instruction) =>
    derived("bonkPlugin", instruction, "stakeDepositRecord", [
      fromAccount("voterWeightRecord"),
    ]),
  ),
  ...[
    ["createVoterWeightRecord", "voterAuthority"] as const,
    ["deposit", "depositAuthority"] as const,
    ["withdraw", "voterAuthority"] as const,
    ["closeVoter", "voterAuthority"] as const,
  ].flatMap(([instruction, authority]) =>
    ["voter", "voterWeightRecord"].map((account) =>
      derived("tokenVoter", instruction, account, [
        fromAccount("registrar"),
        fromAccount("voterAuthority", authority),
      ]),
    ),
  ),
];

const tokenVoterAta = (
  instruction: string,
  account: string,
  owner: string,
): InstructionAccountDefaultRule => ({
  account,
  instruction: prefixed("tokenVoter", instruction),
  defaultValue: associatedTokenAccountValueNode({
    owner: accountValueNode(owner),
    mint: accountValueNode("mint"),
    tokenProgram: accountValueNode("tokenProgram"),
  }),
});

const setDefaultsVisitor = setInstructionAccountDefaultValuesVisitor([
  ...derivedAccounts,
  tokenVoterAta("deposit", "vault", "voter"),
  tokenVoterAta("deposit", "depositToken", "depositAuthority"),
  tokenVoterAta("withdraw", "vault", "voter"),
  tokenVoterAta("withdraw", "destination", "voterAuthority"),
  { account: "instructions", defaultValue: SYSVAR_INSTRUCTIONS_VALUE_NODE },
]);

// The program transfers the rent of a larger registrar from this account, but
// does not declare it as `mut`, so the IDL has it as read-only.
const fixWritableAccountsVisitor = updateInstructionsVisitor({
  [prefixed("tokenHaver", "configureMints")]: {
    accounts: { payer: { isWritable: true } },
  },
});

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/governance-program-library",
  },
  visitors: [
    setProgramAddressesVisitor,
    removeConstantsVisitor,
    fillIdlGapsVisitor,
    prefixNamesVisitor,
    fixWritableAccountsVisitor,
    addPdasVisitor(PDAS),
    linkAccountPdasVisitor,
    setDefaultsVisitor,
  ],
});
