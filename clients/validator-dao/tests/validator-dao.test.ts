import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import { getStakeInstruction, parseStakeInstruction } from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectInstruction } = checkFixtures(fixtures);

describe("instructions", () => {
  test("stake", async () => {
    await expectInstruction(
      "stake",
      parseStakeInstruction,
      getStakeInstruction,
    );
  });
});
