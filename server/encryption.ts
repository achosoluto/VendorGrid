import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

/**
 * Field-level encryption at rest (AES-256-GCM).
 *
 * Key management:
 *   - New ciphertext is derived from a DEDICATED `ENCRYPTION_KEY`, kept separate
 *     from `SESSION_SECRET`. Coupling the two (the previous behaviour) meant
 *     rotating the session secret silently made all stored banking data
 *     undecryptable, and one leaked secret compromised BOTH session integrity
 *     and data-at-rest. They are now independent.
 *   - Backward compatibility: ciphertext written before this change has no
 *     version prefix and was derived from `SESSION_SECRET`. `decrypt()` still
 *     reads it, so this is a non-breaking upgrade. New writes are prefixed `v2:`.
 *
 * Migration: set `ENCRYPTION_KEY` (>=32 chars, random). Legacy rows keep
 * decrypting via `SESSION_SECRET`; re-saving a profile re-encrypts it under
 * `ENCRYPTION_KEY`.
 */

const ALGORITHM = 'aes-256-gcm';
const SALT_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32;
const V2_PREFIX = 'v2:';

function primarySecret(): string {
  const enc = process.env.ENCRYPTION_KEY;
  if (enc) {
    if (enc.length < 32) {
      throw new Error('ENCRYPTION_KEY must be at least 32 characters.');
    }
    return enc;
  }
  const session = process.env.SESSION_SECRET;
  if (session) {
    console.warn(
      '[encryption] ENCRYPTION_KEY is not set; falling back to SESSION_SECRET (deprecated). ' +
        'Set a dedicated ENCRYPTION_KEY — see README / operational-runbooks.md.',
    );
    return session;
  }
  throw new Error('ENCRYPTION_KEY (or legacy SESSION_SECRET) is required for encryption.');
}

/** Ordered list of secrets to try when decrypting, most-preferred first. */
function candidateSecrets(isLegacy: boolean): string[] {
  const enc = process.env.ENCRYPTION_KEY;
  const session = process.env.SESSION_SECRET;
  if (isLegacy) {
    // Legacy (unprefixed) ciphertext was only ever derived from SESSION_SECRET.
    return session ? [session] : [];
  }
  // v2 ciphertext: prefer ENCRYPTION_KEY, but tolerate a deployment that wrote
  // v2 while still on the SESSION_SECRET fallback.
  return [enc, session].filter((s): s is string => Boolean(s));
}

function deriveKey(secret: string, salt: Buffer): Buffer {
  return scryptSync(secret, salt, KEY_LENGTH);
}

export function encrypt(text: string): string {
  if (!text) return '';

  const secret = primarySecret();
  const salt = randomBytes(SALT_LENGTH);
  const key = deriveKey(secret, salt);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const tag = cipher.getAuthTag();
  const payload = Buffer.concat([salt, iv, tag, Buffer.from(encrypted, 'hex')]).toString('base64');
  return V2_PREFIX + payload;
}

export function decrypt(encryptedText: string): string {
  if (!encryptedText) return '';

  const isV2 = encryptedText.startsWith(V2_PREFIX);
  const payload = isV2 ? encryptedText.slice(V2_PREFIX.length) : encryptedText;
  const buffer = Buffer.from(payload, 'base64');

  const salt = buffer.subarray(0, SALT_LENGTH);
  const iv = buffer.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const tag = buffer.subarray(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
  const encrypted = buffer.subarray(SALT_LENGTH + IV_LENGTH + TAG_LENGTH);

  const secrets = candidateSecrets(!isV2);
  if (secrets.length === 0) {
    throw new Error('No decryption secret available (set ENCRYPTION_KEY / SESSION_SECRET).');
  }

  let lastError: unknown;
  for (const secret of secrets) {
    try {
      const key = deriveKey(secret, salt);
      const decipher = createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(tag);
      const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
      return decrypted.toString('utf8');
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(
    `Failed to decrypt field with available secret(s): ${(lastError as Error)?.message ?? 'unknown error'}`,
  );
}
