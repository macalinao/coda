/// <reference types="bun" />

// The fixtures are mainnet accounts and instructions, captured in January 2027.
// realm-voter is not deployed on mainnet and has no accounts on devnet.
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
} from "@solana/kit";
import * as gpl from "../src/index.js";
import fixtures from "./fixtures.json" with { type: "json" };

type AccountName = keyof typeof fixtures.accounts;
type InstructionName = keyof typeof fixtures.instructions;

/**
 * Decodes an account, checks that encoding it again is lossless, and checks
 * that its address is the PDA derived from its contents.
 */
async function expectAccount<TFrom, TTo extends TFrom>(
  name: AccountName,
  codec: Codec<TFrom, TTo>,
  findPda: (data: TTo) => Promise<ProgramDerivedAddress>,
): Promise<TTo> {
  const fixture = fixtures.accounts[name];
  const bytes = getBase64Encoder().encode(fixture.data);
  const [data, size] = codec.read(bytes, 0);
  expect(codec.encode(data)).toEqual(new Uint8Array(bytes.slice(0, size)));
  const [pda] = await findPda(data);
  expect(pda).toBe(address(fixture.address));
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
      // be writable only because of another instruction. Signers are not
      // compared: governance PDAs sign through CPIs, which a transaction does
      // not show.
      accounts.forEach((account, index) => {
        if (isWritableRole(account.role)) {
          expect(fixture.accounts[index]?.writable).toBe(true);
        }
      });
    },
  };
}

describe("accounts", () => {
  it("decodes the nft-voter accounts", async () => {
    const registrar = await expectAccount(
      "nftVoterRegistrar",
      gpl.getNftVoterRegistrarCodec(),
      gpl.findNftVoterRegistrarPda,
    );
    expect(registrar.collectionConfigs.length).toBeGreaterThan(0);
    await expectAccount(
      "nftVoterVoterWeightRecord",
      gpl.getNftVoterVoterWeightRecordCodec(),
      gpl.findNftVoterVoterWeightRecordPda,
    );
    await expectAccount(
      "nftVoterMaxVoterWeightRecord",
      gpl.getNftVoterMaxVoterWeightRecordCodec(),
      gpl.findNftVoterMaxVoterWeightRecordPda,
    );
    await expectAccount(
      "nftVoterNftVoteRecord",
      gpl.getNftVoterNftVoteRecordCodec(),
      gpl.findNftVoterNftVoteRecordPda,
    );
  });

  it("decodes the core-voter accounts", async () => {
    await expectAccount(
      "coreVoterRegistrar",
      gpl.getCoreVoterRegistrarCodec(),
      gpl.findCoreVoterRegistrarPda,
    );
    const record = await expectAccount(
      "coreVoterVoterWeightRecord",
      gpl.getCoreVoterVoterWeightRecordCodec(),
      gpl.findCoreVoterVoterWeightRecordPda,
    );
    expect(record.voterWeight).toBe(350_000_000n);
    await expectAccount(
      "coreVoterMaxVoterWeightRecord",
      gpl.getCoreVoterMaxVoterWeightRecordCodec(),
      gpl.findCoreVoterMaxVoterWeightRecordPda,
    );
    await expectAccount(
      "coreVoterAssetVoteRecord",
      gpl.getCoreVoterAssetVoteRecordCodec(),
      gpl.findCoreVoterAssetVoteRecordPda,
    );
  });

  it("decodes the token-haver accounts", async () => {
    const registrar = await expectAccount(
      "tokenHaverRegistrar",
      gpl.getTokenHaverRegistrarCodec(),
      gpl.findTokenHaverRegistrarPda,
    );
    expect(registrar.mints).toEqual([
      address("GREED2ydXqtNca1yqK4BxZhC58SbW9jm1Kdhm6e85psf"),
    ]);
    await expectAccount(
      "tokenHaverVoterWeightRecord",
      gpl.getTokenHaverVoterWeightRecordCodec(),
      gpl.findTokenHaverVoterWeightRecordPda,
    );
  });

  it("decodes the token-voter accounts", async () => {
    await expectAccount(
      "tokenVoterRegistrar",
      gpl.getTokenVoterRegistrarCodec(),
      gpl.findTokenVoterRegistrarPda,
    );
    const voter = await expectAccount(
      "tokenVoterVoter",
      gpl.getTokenVoterVoterCodec(),
      gpl.findTokenVoterVoterPda,
    );
    const record = await expectAccount(
      "tokenVoterVoterWeightRecord",
      gpl.getTokenVoterVoterWeightRecordCodec(),
      async ({ realm, governingTokenMint, governingTokenOwner }) => {
        const [registrar] = await gpl.findTokenVoterRegistrarPda({
          realm,
          governingTokenMint,
        });
        return gpl.findTokenVoterVoterWeightRecordPda({
          registrar,
          voterAuthority: governingTokenOwner,
        });
      },
    );
    expect(voter.deposits[0]?.amountDepositedNative).toBe(record.voterWeight);
    await expectAccount(
      "tokenVoterMaxVoterWeightRecord",
      gpl.getTokenVoterMaxVoterWeightRecordCodec(),
      gpl.findTokenVoterMaxVoterWeightRecordPda,
    );
  });

  it("decodes the quadratic accounts", async () => {
    await expectAccount(
      "quadraticRegistrar",
      gpl.getQuadraticRegistrarCodec(),
      gpl.findQuadraticRegistrarPda,
    );
    await expectAccount(
      "quadraticVoterWeightRecord",
      gpl.getQuadraticVoterWeightRecordCodec(),
      gpl.findQuadraticVoterWeightRecordPda,
    );
  });

  it("decodes the bonk-plugin accounts", async () => {
    await expectAccount(
      "bonkPluginRegistrar",
      gpl.getBonkPluginRegistrarCodec(),
      gpl.findBonkPluginRegistrarPda,
    );
    await expectAccount(
      "bonkPluginVoterWeightRecord",
      gpl.getBonkPluginVoterWeightRecordCodec(),
      gpl.findBonkPluginVoterWeightRecordPda,
    );
    await expectAccount(
      "bonkPluginStakeDepositRecord",
      gpl.getBonkPluginStakeDepositRecordCodec(),
      () =>
        gpl.findBonkPluginStakeDepositRecordPda({
          voterWeightRecord: address(
            fixtures.accounts.bonkPluginVoterWeightRecord.address,
          ),
        }),
    );
  });

  it("decodes the gateway accounts", async () => {
    await expectAccount(
      "gatewayRegistrar",
      gpl.getGatewayRegistrarCodec(),
      gpl.findGatewayRegistrarPda,
    );
    await expectAccount(
      "gatewayVoterWeightRecord",
      gpl.getGatewayVoterWeightRecordCodec(),
      gpl.findGatewayVoterWeightRecordPda,
    );
  });
});

describe("instructions", () => {
  it("creates a quadratic registrar chained to another plugin", async () => {
    const ix = observed("quadraticCreateRegistrar");
    const { coefficients, usePreviousVoterWeightPlugin } = gpl
      .getQuadraticCreateRegistrarInstructionDataDecoder()
      .decode(ix.data);
    expect(usePreviousVoterWeightPlugin).toBe(true);
    ix.expectMatch(
      await gpl.getQuadraticCreateRegistrarInstructionAsync({
        governanceProgramId: ix.at(1),
        realm: ix.at(2),
        governingTokenMint: ix.at(3),
        realmAuthority: ix.signer(4),
        payer: ix.signer(5),
        coefficients,
        usePreviousVoterWeightPlugin,
      }),
      1,
    );
  });

  it("creates a gateway registrar and voter weight record", async () => {
    const registrar = observed("gatewayCreateRegistrar");
    registrar.expectMatch(
      await gpl.getGatewayCreateRegistrarInstructionAsync({
        governanceProgramId: registrar.at(1),
        realm: registrar.at(2),
        governingTokenMint: registrar.at(3),
        realmAuthority: registrar.signer(4),
        gatekeeperNetwork: registrar.at(5),
        payer: registrar.signer(6),
        ...gpl
          .getGatewayCreateRegistrarInstructionDataDecoder()
          .decode(registrar.data),
      }),
    );

    // The IDL stored on chain wrongly lists six accounts for this one.
    const record = observed("gatewayCreateVoterWeightRecord");
    record.expectMatch(
      gpl.getGatewayCreateVoterWeightRecordInstruction({
        registrar: record.at(0),
        voterWeightRecord: record.at(1),
        payer: record.signer(2),
        ...gpl
          .getGatewayCreateVoterWeightRecordInstructionDataDecoder()
          .decode(record.data),
      }),
    );
  });

  it("creates an nft-voter voter weight record", async () => {
    const ix = observed("nftVoterCreateVoterWeightRecord");
    ix.expectMatch(
      await gpl.getNftVoterCreateVoterWeightRecordInstructionAsync({
        governanceProgramId: ix.at(1),
        realm: ix.at(2),
        realmGoverningTokenMint: ix.at(3),
        payer: ix.signer(4),
        ...gpl
          .getNftVoterCreateVoterWeightRecordInstructionDataDecoder()
          .decode(ix.data),
      }),
    );
  });

  it("casts an nft-voter vote with remaining accounts", () => {
    const ix = observed("nftVoterCastNftVote");
    ix.expectMatch(
      gpl.getNftVoterCastNftVoteInstruction({
        registrar: ix.at(0),
        voterWeightRecord: ix.at(1),
        voterTokenOwnerRecord: ix.at(2),
        voterAuthority: ix.signer(3),
        payer: ix.signer(4),
        ...gpl.getNftVoterCastNftVoteInstructionDataDecoder().decode(ix.data),
      }),
      3,
    );
  });

  it("derives the token-voter deposit accounts", async () => {
    const ix = observed("tokenVoterDeposit");
    ix.expectMatch(
      await gpl.getTokenVoterDepositInstructionAsync({
        registrar: ix.at(0),
        tokenOwnerRecord: ix.at(4),
        mint: ix.at(5),
        depositAuthority: ix.signer(7),
        tokenProgram: ix.at(8),
        ...gpl.getTokenVoterDepositInstructionDataDecoder().decode(ix.data),
      }),
    );
  });

  it("closes a token-voter voter", async () => {
    const ix = observed("tokenVoterCloseVoter");
    ix.expectMatch(
      await gpl.getTokenVoterCloseVoterInstructionAsync({
        registrar: ix.at(0),
        voterAuthority: ix.signer(3),
        solDestination: ix.at(4),
        tokenProgram: ix.at(5),
      }),
      1,
    );
  });

  it("derives the bonk-plugin stake deposit record", async () => {
    const ix = observed("bonkPluginCreateVoterWeightRecord");
    ix.expectMatch(
      await gpl.getBonkPluginCreateVoterWeightRecordInstructionAsync({
        registrar: ix.at(0),
        voterWeightRecord: ix.at(1),
        payer: ix.signer(3),
        ...gpl
          .getBonkPluginCreateVoterWeightRecordInstructionDataDecoder()
          .decode(ix.data),
      }),
    );
  });
});

describe("accounts the IDLs get wrong", () => {
  it("lets the payer of the token-haver mints pay", () => {
    const registrar = address(fixtures.accounts.tokenHaverRegistrar.address);
    const payer = createNoopSigner(registrar);
    const { accounts } = gpl.getTokenHaverConfigureMintsInstruction({
      registrar,
      realm: registrar,
      payer,
      realmAuthority: payer,
      mints: [],
    });
    expect(accounts[2].role).toBe(AccountRole.WRITABLE_SIGNER);
  });
});

describe("errors", () => {
  it("numbers the errors missing from the IDLs like the programs do", () => {
    expect(gpl.NFT_VOTER_ERROR__INVALID_REALM_AUTHORITY).toBe(6000);
    expect(gpl.GATEWAY_ERROR__INVALID_GATEWAY_TOKEN).toBe(6009);
    expect(gpl.QUADRATIC_ERROR__INVALID_REALM_AUTHORITY).toBe(6000);
    expect(gpl.REALM_VOTER_ERROR__INVALID_REALM_AUTHORITY).toBe(6000);
  });
});
