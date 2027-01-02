/// <reference types="bun" />

// The fixtures are mainnet accounts and instructions, captured in January 2027
// and mostly from the realm Dsh5QZbhK7MLoC8cxaNwL5Nta2rrLiDWuRA4gnkLfopi.
// proposalVersionedTransaction and proposalTransactionBuffer come from
// simulating the instructions that create them, as none existed on chain.
import { describe, expect, it } from "bun:test";
import type {
  Address,
  Codec,
  Instruction,
  ProgramDerivedAddress,
} from "@solana/kit";
import {
  AccountRole,
  address,
  createNoopSigner,
  getBase16Encoder,
  getBase64Encoder,
  isWritableRole,
  none,
} from "@solana/kit";
import * as gov from "../src/index.js";
import fixtures from "./fixtures.json" with { type: "json" };

const TOKEN_2022_PROGRAM = address(
  "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
);

type AccountName = keyof typeof fixtures.accounts;
type InstructionName = keyof typeof fixtures.instructions;

const addressOf = (name: AccountName): Address =>
  address(fixtures.accounts[name].address);

/**
 * Decodes an account, checks that encoding it again is lossless, and checks
 * that its address is the PDA derived from its contents.
 */
async function expectAccount<TFrom, TTo extends TFrom>(
  name: AccountName,
  codec: Codec<TFrom, TTo>,
  findPda?: (data: TTo) => Promise<ProgramDerivedAddress>,
): Promise<TTo> {
  const bytes = getBase64Encoder().encode(fixtures.accounts[name].data);
  const [data, size] = codec.read(bytes, 0);
  expect(codec.encode(data)).toEqual(new Uint8Array(bytes.slice(0, size)));
  if (findPda) {
    const [pda] = await findPda(data);
    expect(pda).toBe(addressOf(name));
  }
  return data;
}

/** An observed instruction, with lookups for the accounts it was sent with. */
function observed(name: InstructionName) {
  const fixture = fixtures.instructions[name];
  const at = (index: number): Address => {
    const meta = fixture.accounts[index];
    if (!meta) {
      throw new Error(`${name} has no account ${index}`);
    }
    return address(meta.address);
  };
  return {
    at,
    signer: (index: number) => createNoopSigner(at(index)),
    data: getBase16Encoder().encode(fixture.data),
    /** Checks the instruction, up to the remaining accounts it was sent with. */
    expectMatch: (instruction: Instruction, remainingAccounts = 0) => {
      const accounts = instruction.accounts ?? [];
      expect(accounts.map((a) => a.address as string)).toEqual(
        fixture.accounts.slice(0, accounts.length).map((a) => a.address),
      );
      expect(fixture.accounts.length - accounts.length).toBe(remainingAccounts);
      expect(new Uint8Array(instruction.data ?? [])).toEqual(
        new Uint8Array(getBase16Encoder().encode(fixture.data)),
      );
      // Fixtures have the flags of the whole transaction, where an account can
      // be writable only because of another instruction.
      accounts.forEach((account, index) => {
        if (isWritableRole(account.role)) {
          expect(fixture.accounts[index]?.writable).toBe(true);
        }
      });
    },
  };
}

const addresses = (instruction: Instruction): string[] =>
  (instruction.accounts ?? []).map((a) => a.address);

describe("accounts", () => {
  it("decodes a realm and its config", async () => {
    const realm = await expectAccount(
      "realm",
      gov.getRealmV2Codec(),
      ({ name }) => gov.findRealmPda({ name }),
    );
    expect(realm.accountType).toBe(gov.GovernanceAccountType.RealmV2);
    await expectAccount(
      "realmConfig",
      gov.getRealmConfigAccountCodec(),
      gov.findRealmConfigPda,
    );
  });

  it("decodes a governance", async () => {
    await expectAccount(
      "governance",
      gov.getGovernanceV2Codec(),
      ({ realm, governedAccount }) =>
        gov.findGovernancePda({ realm, seed: governedAccount }),
    );
  });

  it("decodes a proposal and its transaction, signatory, and votes", async () => {
    const proposal = await expectAccount("proposal", gov.getProposalV2Codec());
    expect(proposal.governance).toBe(addressOf("governance"));
    await expectAccount(
      "proposalTransaction",
      gov.getProposalTransactionV2Codec(),
      ({ proposal: parent, optionIndex, transactionIndex }) =>
        gov.findProposalTransactionPda({
          proposal: parent,
          optionIndex,
          index: transactionIndex,
        }),
    );
    await expectAccount(
      "signatoryRecord",
      gov.getSignatoryRecordV2Codec(),
      gov.findSignatoryRecordPda,
    );
    await expectAccount(
      "proposalDeposit",
      gov.getProposalDepositCodec(),
      gov.findProposalDepositPda,
    );
    await expectAccount(
      "tokenOwnerRecord",
      gov.getTokenOwnerRecordV2Codec(),
      gov.findTokenOwnerRecordPda,
    );
    const vote = await expectAccount(
      "voteRecord",
      gov.getVoteRecordV2Codec(),
      ({ proposal: parent }) =>
        gov.findVoteRecordPda({
          proposal: parent,
          tokenOwnerRecord: addressOf("tokenOwnerRecord"),
        }),
    );
    expect(vote.proposal).toBe(addressOf("proposal"));
    expect(vote.vote.__kind).toBe("Approve");
  });

  it("decodes the program metadata", async () => {
    await expectAccount("programMetadata", gov.getProgramMetadataCodec(), () =>
      gov.findProgramMetadataPda(),
    );
  });

  it("decodes versioned transactions and their buffers", async () => {
    const transaction = await expectAccount(
      "proposalVersionedTransaction",
      gov.getProposalVersionedTransactionCodec(),
      gov.findProposalVersionedTransactionPda,
    );
    const buffer = await expectAccount(
      "proposalTransactionBuffer",
      gov.getProposalTransactionBufferCodec(),
      gov.findProposalTransactionBufferPda,
    );
    expect(buffer.buffer).toHaveLength(buffer.finalBufferSize);
    // A buffer holds the serialized message of the transaction it turns into.
    expect(
      gov.getProposalTransactionMessageDecoder().decode(buffer.buffer),
    ).toEqual(transaction.message);
  });
});

describe("instructions", () => {
  it("casts a vote through a plugin without a max voter weight", () => {
    const ix = observed("castVote");
    ix.expectMatch(
      gov.getCastVoteInstruction({
        realmAccount: ix.at(0),
        governanceAccount: ix.at(1),
        proposalAccount: ix.at(2),
        proposalTokenOwnerRecord: ix.at(3),
        voterTokenOwnerRecord: ix.at(4),
        governanceAuthority: ix.signer(5),
        proposalVoteRecord: ix.at(6),
        governingTokenMint: ix.at(7),
        payer: ix.signer(8),
        realmConfigAccount: ix.at(10),
        voterWeightRecord: ix.at(11),
        ...gov.getCastVoteInstructionDataDecoder().decode(ix.data),
      }),
    );
  });

  it("creates a proposal", () => {
    const ix = observed("createProposal");
    ix.expectMatch(
      gov.getCreateProposalInstruction({
        realmAccount: ix.at(0),
        proposalAccount: ix.at(1),
        governanceAccount: ix.at(2),
        tokenOwnerRecord: ix.at(3),
        governingTokenMint: ix.at(4),
        governanceAuthority: ix.signer(5),
        payer: ix.signer(6),
        realmConfig: ix.at(8),
        voterWeightRecord: ix.at(9),
        proposalDepositAccount: ix.at(10),
        ...gov.getCreateProposalInstructionDataDecoder().decode(ix.data),
      }),
    );
  });

  it("relinquishes a vote", () => {
    const ix = observed("relinquishVote");
    ix.expectMatch(
      gov.getRelinquishVoteInstruction({
        realmAccount: ix.at(0),
        governanceAccount: ix.at(1),
        proposalAccount: ix.at(2),
        tokenOwnerRecord: ix.at(3),
        proposalVoteRecord: ix.at(4),
        governingTokenMint: ix.at(5),
        governanceAuthority: ix.signer(6),
        beneficiaryAccount: ix.at(7),
      }),
    );
  });

  it("deposits governing tokens", () => {
    const ix = observed("depositGoverningTokens");
    ix.expectMatch(
      gov.getDepositGoverningTokensInstruction({
        realmAccount: ix.at(0),
        governingTokenHoldingAccount: ix.at(1),
        governingTokenSourceAccount: ix.at(2),
        governingTokenOwnerAccount: ix.signer(3),
        governingTokenSourceAccountAuthority: ix.signer(4),
        tokenOwnerRecord: ix.at(5),
        payer: ix.signer(6),
        realmConfigAccount: ix.at(9),
        ...gov
          .getDepositGoverningTokensInstructionDataDecoder()
          .decode(ix.data),
      }),
    );
  });

  // The source of the program marks the mint as writable, but the program does
  // not write to it, and the transactions of Realms pass it as read-only.
  const withReadonlyMint = (instruction: Instruction): Instruction => {
    const accounts = instruction.accounts ?? [];
    const mint = accounts.at(-1)?.address as Address;
    return {
      ...instruction,
      accounts: [
        ...accounts.slice(0, -1),
        { address: mint, role: AccountRole.READONLY },
      ],
    };
  };

  it("deposits governing tokens of SPL Token 2022", () => {
    const ix = observed("depositGoverningTokensToken2022");
    ix.expectMatch(
      withReadonlyMint(
        gov.getDepositGoverningTokensInstruction({
          realmAccount: ix.at(0),
          governingTokenHoldingAccount: ix.at(1),
          governingTokenSourceAccount: ix.at(2),
          governingTokenOwnerAccount: ix.signer(3),
          governingTokenSourceAccountAuthority: ix.signer(4),
          tokenOwnerRecord: ix.at(5),
          payer: ix.signer(6),
          tokenProgram: TOKEN_2022_PROGRAM,
          realmConfigAccount: ix.at(9),
          governingTokenMint: ix.at(10),
          ...gov
            .getDepositGoverningTokensInstructionDataDecoder()
            .decode(ix.data),
        }),
      ),
    );
  });

  it("withdraws governing tokens of SPL Token 2022", () => {
    const ix = observed("withdrawGoverningTokensToken2022");
    ix.expectMatch(
      withReadonlyMint(
        gov.getWithdrawGoverningTokensInstruction({
          realmAccount: ix.at(0),
          governingTokenHoldingAccount: ix.at(1),
          governingTokenDestinationAccount: ix.at(2),
          governingTokenOwnerAccount: ix.signer(3),
          tokenOwnerRecord: ix.at(4),
          tokenProgram: TOKEN_2022_PROGRAM,
          realmConfigAccount: ix.at(6),
          governingTokenMint: ix.at(7),
        }),
      ),
    );
  });
});

// The program reads these accounts by position, so an optional account which is
// not provided has to be left out, rather than replaced by the program ID.
describe("optional accounts", () => {
  const signer = createNoopSigner(addressOf("realm"));
  const [a, b, c, d] = [
    addressOf("governance"),
    addressOf("proposal"),
    addressOf("voteRecord"),
    addressOf("realmConfig"),
  ];
  const tokenConfig: gov.GoverningTokenConfigParamsArgs = {
    useVoterWeightAddin: false,
    useMaxVoterWeightAddin: false,
    tokenType: gov.GoverningTokenType.Liquid,
  };
  const configArgs: gov.RealmConfigParamsArgs = {
    useCouncilMint: false,
    minCommunityWeightToCreateGovernance: 1n,
    communityMintMaxVoterWeightSource: gov.mintMaxVoterWeightSource(
      "SupplyFraction",
      [10_000_000_000n],
    ),
    communityTokenConfigArgs: tokenConfig,
    councilTokenConfigArgs: tokenConfig,
  };

  it("creates a realm without a council", () => {
    const instruction = gov.getCreateRealmInstruction({
      realmAccount: a,
      realmAuthority: b,
      communityTokenMint: b,
      communityTokenHoldingAccount: c,
      payer: signer,
      rent: b,
      realmConfig: d,
      name: "realm",
      configArgs,
    });
    expect(instruction.accounts).toHaveLength(9);
    expect(addresses(instruction).at(-1)).toBe(d);
  });

  it("sets a realm config without a council", () => {
    const instruction = gov.getSetRealmConfigInstruction({
      realmAccount: a,
      realmAuthority: signer,
      realmConfig: d,
      configArgs,
    });
    expect(addresses(instruction)).toEqual([
      a,
      signer.address,
      "11111111111111111111111111111111",
      d,
    ]);
  });

  it("creates a proposal with a deposit but without a plugin", () => {
    const instruction = gov.getCreateProposalInstruction({
      realmAccount: a,
      proposalAccount: b,
      governanceAccount: a,
      tokenOwnerRecord: c,
      governingTokenMint: c,
      governanceAuthority: signer,
      payer: signer,
      realmConfig: d,
      proposalDepositAccount: b,
      name: "proposal",
      descriptionLink: "",
      voteType: gov.voteType("SingleChoice"),
      options: ["Approve"],
      useDenyOption: true,
      proposalSeed: c,
    });
    expect(instruction.accounts).toHaveLength(10);
    expect(instruction.accounts.at(-1)).toEqual({
      address: b,
      role: AccountRole.WRITABLE,
    });
    expect(instruction.accounts[6].role).toBe(AccountRole.WRITABLE_SIGNER);
  });

  it("removes the governance delegate", () => {
    const { data } = gov.getSetGovernanceDelegateInstruction({
      currentDelegateOrOwner: signer,
      tokenOwnerRecord: c,
      newGovernanceDelegate: none(),
    });
    expect([...data]).toEqual([3, 0]);
  });
});
