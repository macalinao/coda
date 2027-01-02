import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  getCreateIdempotentAssociatedTokenAccountInstruction,
  getRouteInstruction,
  getRouteV2Instruction,
  getRouteWithAttestationInstruction,
  getRouteWithTokenLedgerInstruction,
  getSetTokenLedgerInstruction,
  getSharedAccountsExactOutRouteInstructionAsync,
  getSharedAccountsRouteInstructionAsync,
  getSharedAccountsRouteV2InstructionAsync,
  getSharedAccountsRouteWithAttestationInstructionAsync,
  getTokenLedgerCodec,
  parseCreateIdempotentAssociatedTokenAccountInstruction,
  parseRouteInstruction,
  parseRouteV2Instruction,
  parseRouteWithAttestationInstruction,
  parseRouteWithTokenLedgerInstruction,
  parseSetTokenLedgerInstruction,
  parseSharedAccountsExactOutRouteInstruction,
  parseSharedAccountsRouteInstruction,
  parseSharedAccountsRouteV2Instruction,
  parseSharedAccountsRouteWithAttestationInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("token ledger", async () => {
    await expectAccount("tokenLedger", getTokenLedgerCodec());
  });
});

describe("instructions", () => {
  test("create idempotent associated token account", async () => {
    await expectInstruction(
      "createIdempotentAssociatedTokenAccount",
      parseCreateIdempotentAssociatedTokenAccountInstruction,
      getCreateIdempotentAssociatedTokenAccountInstruction,
    );
  });

  test("route", async () => {
    await expectInstruction(
      "route",
      parseRouteInstruction,
      getRouteInstruction,
      { remainingAccounts: 53 },
    );
  });

  test("route v2", async () => {
    await expectInstruction(
      "routeV2",
      parseRouteV2Instruction,
      getRouteV2Instruction,
      { remainingAccounts: 23 },
    );
  });

  test("route with attestation", async () => {
    await expectInstruction(
      "routeWithAttestation",
      parseRouteWithAttestationInstruction,
      getRouteWithAttestationInstruction,
      { remainingAccounts: 73, trailingBytes: 24 },
    );
  });

  test("route with token ledger", async () => {
    await expectInstruction(
      "routeWithTokenLedger",
      parseRouteWithTokenLedgerInstruction,
      getRouteWithTokenLedgerInstruction,
      { remainingAccounts: 16 },
    );
  });

  test("set token ledger", async () => {
    await expectInstruction(
      "setTokenLedger",
      parseSetTokenLedgerInstruction,
      getSetTokenLedgerInstruction,
    );
  });

  test("shared accounts exact out route", async () => {
    await expectInstruction(
      "sharedAccountsExactOutRoute",
      parseSharedAccountsExactOutRouteInstruction,
      getSharedAccountsExactOutRouteInstructionAsync,
      { derived: ["programAuthority"], remainingAccounts: 15 },
    );
  });

  test("shared accounts route", async () => {
    await expectInstruction(
      "sharedAccountsRoute",
      parseSharedAccountsRouteInstruction,
      getSharedAccountsRouteInstructionAsync,
      { derived: ["programAuthority"], remainingAccounts: 19 },
    );
  });

  test("shared accounts route v2", async () => {
    await expectInstruction(
      "sharedAccountsRouteV2",
      parseSharedAccountsRouteV2Instruction,
      getSharedAccountsRouteV2InstructionAsync,
      {
        derived: ["programAuthority"],
        remainingAccounts: 77,
        trailingBytes: 44,
      },
    );
  });

  test("shared accounts route with attestation", async () => {
    await expectInstruction(
      "sharedAccountsRouteWithAttestation",
      parseSharedAccountsRouteWithAttestationInstruction,
      getSharedAccountsRouteWithAttestationInstructionAsync,
      {
        derived: ["programAuthority"],
        remainingAccounts: 72,
        trailingBytes: 44,
      },
    );
  });
});
