import type { ReadonlyUint8Array } from "@solana/kit";
import { getUtf8Encoder } from "@solana/kit";

/** Prefix of every name before it is hashed. */
const HASH_PREFIX = "SPL Name Service";

/**
 * Hashes a name for `findNameRecordPda` and the `create` instruction.
 *
 * @param name - Name without its parent, such as `bonfida` for `bonfida.sol`.
 */
export async function hashName(name: string): Promise<ReadonlyUint8Array> {
  const bytes = new Uint8Array(getUtf8Encoder().encode(HASH_PREFIX + name));
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}
