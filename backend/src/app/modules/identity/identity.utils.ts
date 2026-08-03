import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { Prisma } from "../../../generated/prisma/client";
import {
  NID_AUTH_TAG_BYTES,
  NID_ENCRYPTION_ALGORITHM,
  NID_ENCRYPTION_VERSION,
  NID_FINGERPRINT_VERSION,
  NID_IV_BYTES,
} from "./identity.constant";
import type { NidCryptoConfig } from "./identity.interface";

const invalidConfiguration = (): Error =>
  new Error("NID cryptographic configuration is invalid.");

export const decodeNidEncryptionKey = (encodedValue: string): Buffer => {
  const normalizedValue = encodedValue.trim();
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(normalizedValue)) throw invalidConfiguration();
  const key = Buffer.from(normalizedValue, "base64");
  if (key.length !== 32 || key.toString("base64") !== normalizedValue) {
    throw invalidConfiguration();
  }
  return key;
};

export const resolveNidCryptoConfig = (input: {
  NID_ENCRYPTION_KEY: string;
  NID_FINGERPRINT_SECRET: string;
}): NidCryptoConfig => {
  const encryptionKey = decodeNidEncryptionKey(input.NID_ENCRYPTION_KEY);
  const fingerprintSecret = Buffer.from(input.NID_FINGERPRINT_SECRET, "utf8");
  const sameUnderlyingSecret =
    encryptionKey.length === fingerprintSecret.length &&
    timingSafeEqual(encryptionKey, fingerprintSecret);
  if (
    input.NID_ENCRYPTION_KEY === input.NID_FINGERPRINT_SECRET ||
    fingerprintSecret.length < 32 ||
    sameUnderlyingSecret
  ) {
    throw invalidConfiguration();
  }
  return { encryptionKey, fingerprintSecret };
};

export const createNidFingerprint = (nidNumber: string, secret: Buffer): string => {
  const digest = createHmac("sha256", secret)
    .update(`${NID_FINGERPRINT_VERSION}:${nidNumber}`)
    .digest("hex");
  return `v1:${digest}`;
};

const createNidAad = (userId: string): Buffer =>
  Buffer.from(`nid-encryption:v1:${userId}`, "utf8");

export const encryptNid = (nidNumber: string, userId: string, key: Buffer): string => {
  const iv = randomBytes(NID_IV_BYTES);
  const cipher = createCipheriv(NID_ENCRYPTION_ALGORITHM, key, iv, {
    authTagLength: NID_AUTH_TAG_BYTES,
  });
  cipher.setAAD(createNidAad(userId));
  const ciphertext = Buffer.concat([cipher.update(nidNumber, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [
    NID_ENCRYPTION_VERSION,
    iv.toString("base64url"),
    authTag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(":");
};

const decodeCanonicalBase64Url = (value: string): Buffer => {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error("Encrypted identity value is invalid.");
  }
  const decoded = Buffer.from(value, "base64url");
  if (decoded.length === 0 || decoded.toString("base64url") !== value) {
    throw new Error("Encrypted identity value is invalid.");
  }
  return decoded;
};

export const parseEncryptedNid = (storedValue: string) => {
  const parts = storedValue.split(":");
  if (parts.length !== 4) throw new Error("Encrypted identity value is invalid.");
  const [version, encodedIv, encodedAuthTag, encodedCiphertext] = parts;
  if (version !== NID_ENCRYPTION_VERSION) {
    throw new Error("Encrypted identity version is unsupported.");
  }
  const iv = decodeCanonicalBase64Url(encodedIv);
  const authTag = decodeCanonicalBase64Url(encodedAuthTag);
  const ciphertext = decodeCanonicalBase64Url(encodedCiphertext);
  if (iv.length !== NID_IV_BYTES || authTag.length !== NID_AUTH_TAG_BYTES) {
    throw new Error("Encrypted identity value is invalid.");
  }
  return { iv, authTag, ciphertext };
};

export const decryptNid = (storedValue: string, userId: string, key: Buffer): string => {
  const { iv, authTag, ciphertext } = parseEncryptedNid(storedValue);
  const decipher = createDecipheriv(NID_ENCRYPTION_ALGORITHM, key, iv, {
    authTagLength: NID_AUTH_TAG_BYTES,
  });
  decipher.setAAD(createNidAad(userId));
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
};

export const isNidFingerprintConflict = (error: unknown): boolean => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
    return false;
  }
  const target = error.meta?.target;
  const targetText = Array.isArray(target) ? target.map(String).join(",") : String(target ?? "");
  return targetText.includes("nidFingerprint") || targetText.includes("user_nidFingerprint");
};
