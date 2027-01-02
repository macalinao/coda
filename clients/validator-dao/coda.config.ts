import {
  defineConfig,
  publicKeyValueNode,
  setInstructionAccountDefaultValuesVisitor,
  updateProgramsVisitor,
} from "@macalinao/coda";

export default defineConfig({
  outputDir: "./src/generated",
  docs: {
    npmPackageName: "@solana-programs/validator-dao",
  },
  visitors: [
    // The IDL does not have the address of the program.
    updateProgramsVisitor({
      solanaValidatorDao: {
        name: "validatorDao",
        publicKey: "AwyKDr1Z5BfdvK3jX1UWopyjsJSV5cq4cuJpoYLofyEn",
      },
    }),
    setInstructionAccountDefaultValuesVisitor([
      {
        account: "stakeConfig",
        defaultValue: publicKeyValueNode(
          "StakeConfig11111111111111111111111111111111",
          "stakeConfig",
        ),
      },
      {
        account: "stakeProgram",
        defaultValue: publicKeyValueNode(
          "Stake11111111111111111111111111111111111111",
          "stakeProgram",
        ),
      },
      {
        account: "rentProgram",
        defaultValue: publicKeyValueNode(
          "SysvarRent111111111111111111111111111111111",
          "rent",
        ),
      },
      {
        account: "clockProgram",
        defaultValue: publicKeyValueNode(
          "SysvarC1ock11111111111111111111111111111111",
          "clock",
        ),
      },
      {
        account: "stakeHistory",
        defaultValue: publicKeyValueNode(
          "SysvarStakeHistory1111111111111111111111111",
          "stakeHistory",
        ),
      },
    ]),
  ],
});
