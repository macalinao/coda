import { describe, test } from "bun:test";
import { checkFixtures } from "../../../scripts/client-fixtures.ts";
import {
  getCloseDirectorInstructionAsync,
  getDirectorCodec,
  getInitDirectorInstructionAsync,
  getSetStakeTargetInstructionAsync,
  parseCloseDirectorInstruction,
  parseInitDirectorInstruction,
  parseSetStakeTargetInstruction,
} from "../src/index.ts";
import fixtures from "./fixtures.json" with { type: "json" };

const { expectAccount, expectInstruction } = checkFixtures(fixtures);

describe("accounts", () => {
  test("director", async () => {
    await expectAccount("director", getDirectorCodec());
  });
});

describe("instructions", () => {
  test("close director", async () => {
    await expectInstruction(
      "closeDirector",
      parseCloseDirectorInstruction,
      getCloseDirectorInstructionAsync,
      { derived: ["director"] },
    );
  });

  test("init director", async () => {
    await expectInstruction(
      "initDirector",
      parseInitDirectorInstruction,
      getInitDirectorInstructionAsync,
      { derived: ["director"] },
    );
  });

  test("set stake target", async () => {
    await expectInstruction(
      "setStakeTarget",
      parseSetStakeTargetInstruction,
      getSetStakeTargetInstructionAsync,
      { derived: ["director"] },
    );
  });
});
