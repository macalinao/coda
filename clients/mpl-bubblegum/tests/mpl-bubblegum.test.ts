import { AccountRole, address, createNoopSigner } from "@solana/kit";
import { describe, expect, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  getBurnInstructionAsync,
  getTransferInstructionAsync,
  parseBurnInstruction,
  parseTransferInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectInstruction } = checkFixtures(fixtures);

describe("instructions", () => {
  test("burn", async () => {
    await expectInstruction(
      "burn",
      parseBurnInstruction,
      getBurnInstructionAsync,
      { derived: ["treeAuthority"] },
    );
  });

  test("transfer", async () => {
    // The Merkle proof follows the accounts of the instruction.
    await expectInstruction(
      "transfer",
      parseTransferInstruction,
      getTransferInstructionAsync,
      { derived: ["treeAuthority"], remainingAccounts: 3 },
    );
  });
});

describe("the signer of a leaf", () => {
  const owner = address("5hkbkxswXpLj1Pwdbz5B1pJ8VFZrXxCjZKzUtYJgvb8Q");
  const delegate = address("2dRjf76RXhS4ugqTms4GBh7L8mjqGJr7cHf3ZTwqSxoh");
  const shared = {
    newLeafOwner: owner,
    merkleTree: delegate,
    root: Array<number>(32).fill(0),
    dataHash: Array<number>(32).fill(0),
    creatorHash: Array<number>(32).fill(0),
    nonce: 0,
    index: 0,
  };

  test("is the owner", async () => {
    const { accounts } = await getTransferInstructionAsync({
      ...shared,
      leafOwner: createNoopSigner(owner),
      leafDelegate: delegate,
    });
    expect(accounts[1].role).toBe(AccountRole.READONLY_SIGNER);
    expect(accounts[2].role).toBe(AccountRole.READONLY);
  });

  test("is the delegate", async () => {
    const { accounts } = await getTransferInstructionAsync({
      ...shared,
      leafOwner: owner,
      leafDelegate: createNoopSigner(delegate),
    });
    expect(accounts[1].role).toBe(AccountRole.READONLY);
    expect(accounts[2].role).toBe(AccountRole.READONLY_SIGNER);
  });
});
