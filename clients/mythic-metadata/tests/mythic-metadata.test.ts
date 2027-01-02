import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  findMetadataKeyPda,
  findMetadataPda,
  getAppendMetadataItemInstruction,
  getAppendMetadataItemsInstruction,
  getCreateMetadataInstructionAsync,
  getMetadataCodec,
  getMetadataKeyCodec,
  getUpdateMetadataItemInstruction,
  parseAppendMetadataItemInstruction,
  parseAppendMetadataItemsInstruction,
  parseCreateMetadataInstruction,
  parseUpdateMetadataItemInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("metadata", async () => {
    await expectAccount(
      "metadata",
      getMetadataCodec(),
      async ({ metadataKeyId, issuingAuthority, subject }) => {
        const [metadataMetadataKey] = await findMetadataKeyPda({
          id: metadataKeyId,
        });
        return findMetadataPda({
          metadataMetadataKey,
          issuingAuthority,
          subject,
        });
      },
    );
  });

  test("metadata key", async () => {
    await expectAccount("metadataKey", getMetadataKeyCodec(), ({ id }) =>
      findMetadataKeyPda({ id }),
    );
  });
});

describe("instructions", () => {
  test("append metadata item", async () => {
    await expectInstruction(
      "appendMetadataItem",
      parseAppendMetadataItemInstruction,
      getAppendMetadataItemInstruction,
    );
  });

  test("append metadata items", async () => {
    await expectInstruction(
      "appendMetadataItems",
      parseAppendMetadataItemsInstruction,
      getAppendMetadataItemsInstruction,
      { remainingAccounts: 5 },
    );
  });

  test("create metadata", async () => {
    await expectInstruction(
      "createMetadata",
      parseCreateMetadataInstruction,
      getCreateMetadataInstructionAsync,
      { derived: ["metadata"] },
    );
  });

  test("update metadata item", async () => {
    await expectInstruction(
      "updateMetadataItem",
      parseUpdateMetadataItemInstruction,
      getUpdateMetadataItemInstruction,
    );
  });
});
