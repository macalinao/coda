import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findNameRecordPda,
  getCreateInstructionAsync,
  getDeleteInstruction,
  getNameRecordCodec,
  getReallocInstruction,
  getTransferInstruction,
  getUpdateInstruction,
  hashName,
  parseCreateInstruction,
  parseDeleteInstruction,
  parseReallocInstruction,
  parseTransferInstruction,
  parseUpdateInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("name record", async () => {
    await expectAccount(
      "nameRecord",
      getNameRecordCodec(),
      async ({ class: nameClass, parentName }) =>
        findNameRecordPda({
          hashedName: await hashName("bonfida"),
          nameClass,
          parentName,
        }),
    );
  });
});

describe("instructions", () => {
  test("create", async () => {
    await expectInstruction(
      "create",
      parseCreateInstruction,
      getCreateInstructionAsync,
      { derived: ["nameAccount"] },
    );
  });

  test("delete", async () => {
    await expectInstruction(
      "delete",
      parseDeleteInstruction,
      getDeleteInstruction,
    );
  });

  test("realloc", async () => {
    await expectInstruction(
      "realloc",
      parseReallocInstruction,
      getReallocInstruction,
    );
  });

  test("transfer", async () => {
    await expectInstruction(
      "transfer",
      parseTransferInstruction,
      getTransferInstruction,
    );
  });

  test("update", async () => {
    await expectInstruction(
      "update",
      parseUpdateInstruction,
      getUpdateInstruction,
    );
  });
});
