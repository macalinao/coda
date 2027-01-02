/// <reference types="bun" />

import type {
  AccountMeta,
  Address,
  Codec,
  Instruction,
  InstructionWithAccounts,
  InstructionWithData,
  ProgramDerivedAddress,
  ReadonlyUint8Array,
  TransactionSigner,
} from "@solana/kit";
import {
  AccountRole,
  address,
  createNoopSigner,
  getBase16Encoder,
  getBase64Encoder,
  isSignerRole,
  isWritableRole,
} from "@solana/kit";
import { expect } from "bun:test";

interface AccountFixture {
  readonly address: string;
  /** Base64 */
  readonly data: string;
}

/**
 * An instruction of a mainnet transaction. The flags of its accounts are those
 * of the whole transaction.
 */
interface InstructionFixture {
  readonly signature: string;
  /** Whether another program called it, so that PDAs may sign it. */
  readonly inner?: boolean;
  readonly accounts: readonly {
    readonly address: string;
    readonly signer: boolean;
    readonly writable: boolean;
  }[];
  /** Base16 */
  readonly data: string;
}

interface Fixtures {
  readonly programAddress: string;
  readonly accounts: Readonly<Partial<Record<string, AccountFixture>>>;
  readonly instructions: Readonly<Partial<Record<string, InstructionFixture>>>;
}

type ObservedInstruction = Instruction &
  InstructionWithAccounts<readonly AccountMeta[]> &
  InstructionWithData<ReadonlyUint8Array>;

interface ParsedInstruction {
  readonly accounts: Readonly<Record<string, AccountMeta | undefined>>;
  readonly data: object;
}

interface AccountOptions {
  /**
   * Set if the program shrinks the contents, but not the account, or keeps data
   * after the contents which is not in its IDL.
   */
  readonly hasStaleBytes?: boolean;
}

interface RebuildOptions {
  /** Accounts which the builder has to fill in by itself. */
  readonly derived?: readonly string[];
  /** Number of accounts after those which the client knows about. */
  readonly remainingAccounts?: number;
  /** Number of bytes after the arguments which the IDL knows about. */
  readonly trailingBytes?: number;
}

const ROLES = [
  [AccountRole.READONLY, AccountRole.READONLY_SIGNER],
  [AccountRole.WRITABLE, AccountRole.WRITABLE_SIGNER],
] as const;

/** Checks a generated client against the accounts and instructions in `fixtures`. */
export function checkFixtures<TFixtures extends Fixtures>(
  fixtures: TFixtures,
): {
  addressOf: (name: keyof TFixtures["accounts"] & string) => Address;
  expectAccount: <TFrom, TTo extends TFrom>(
    name: keyof TFixtures["accounts"] & string,
    codec: Codec<TFrom, TTo>,
    findPda?: (data: TTo) => Promise<ProgramDerivedAddress>,
    options?: AccountOptions,
  ) => Promise<TTo>;
  observed: (
    name: keyof TFixtures["instructions"] & string,
  ) => ObservedInstruction;
  expectInstruction: <TParsed extends ParsedInstruction>(
    name: keyof TFixtures["instructions"] & string,
    parse: (instruction: ObservedInstruction) => TParsed,
    build: (input: never) => Instruction | Promise<Instruction>,
    options?: RebuildOptions,
  ) => Promise<TParsed>;
} {
  const accountFixture = (name: string): AccountFixture => {
    const fixture = fixtures.accounts[name];
    if (!fixture) {
      throw new Error(`There is no account fixture named ${name}`);
    }
    return fixture;
  };
  const instructionFixture = (name: string): InstructionFixture => {
    const fixture = fixtures.instructions[name];
    if (!fixture) {
      throw new Error(`There is no instruction fixture named ${name}`);
    }
    return fixture;
  };
  const observed = (name: string): ObservedInstruction => {
    const fixture = instructionFixture(name);
    return {
      programAddress: address(fixtures.programAddress),
      accounts: fixture.accounts.map((account) => ({
        address: address(account.address),
        role: ROLES[account.writable ? 1 : 0][account.signer ? 1 : 0],
      })),
      data: getBase16Encoder().encode(fixture.data),
    };
  };

  return {
    addressOf: (name) => address(accountFixture(name).address),

    /**
     * Decodes an account, checks that encoding it again is lossless, and checks
     * that its address is the PDA derived from its contents. Bytes after the
     * decoded ones have to be zero, unless they can be stale.
     */
    expectAccount: async (
      name,
      codec,
      findPda,
      { hasStaleBytes = false } = {},
    ) => {
      const fixture = accountFixture(name);
      const bytes = new Uint8Array(getBase64Encoder().encode(fixture.data));
      const [data, size] = codec.read(bytes, 0);
      expect(new Uint8Array(codec.encode(data))).toEqual(bytes.slice(0, size));
      if (!hasStaleBytes) {
        expect(bytes.slice(size).every((byte) => byte === 0)).toBe(true);
      }
      if (findPda) {
        const [pda] = await findPda(data);
        expect<string>(pda).toBe(fixture.address);
      }
      return data;
    },

    observed,

    /**
     * Parses an instruction, builds it again from what was parsed, and checks
     * that the result has the same accounts and data.
     */
    expectInstruction: async (
      name,
      parse,
      build,
      { derived = [], remainingAccounts = 0, trailingBytes = 0 } = {},
    ) => {
      const { inner = false } = instructionFixture(name);
      const instruction = observed(name);
      const parsed = parse(instruction);
      const input: Record<string, Address | TransactionSigner> = {};
      for (const [key, meta] of Object.entries(parsed.accounts)) {
        if (meta && !derived.includes(key)) {
          // The builders reject an account which has to sign, but did not.
          input[key] =
            inner || isSignerRole(meta.role)
              ? createNoopSigner(meta.address)
              : meta.address;
        }
      }
      for (const key of derived) {
        expect(Object.keys(parsed.accounts)).toContain(key);
      }

      // The builders rename an argument which has the name of an account.
      const args = Object.fromEntries(
        Object.entries(parsed.data).map(([key, value]: [string, unknown]) => [
          key in parsed.accounts ? `${key}Arg` : key,
          value,
        ]),
      );

      const built = await build({ ...args, ...input } as never);
      const accounts = built.accounts ?? [];
      expect(built.programAddress).toBe(instruction.programAddress);
      expect(accounts.map((account) => account.address)).toEqual(
        instruction.accounts
          .slice(0, accounts.length)
          .map((account) => account.address),
      );
      expect(instruction.accounts.length - accounts.length).toBe(
        remainingAccounts,
      );
      expect(new Uint8Array(built.data ?? [])).toEqual(
        new Uint8Array(instruction.data).slice(
          0,
          instruction.data.length - trailingBytes,
        ),
      );
      accounts.forEach((account, index) => {
        const role = instruction.accounts[index].role;
        if (isWritableRole(account.role)) {
          expect(isWritableRole(role)).toBe(true);
        }
        if (isSignerRole(account.role) && !inner) {
          expect(isSignerRole(role)).toBe(true);
        }
      });
      return parsed;
    },
  };
}
