export interface NidCryptoConfig {
  encryptionKey: Buffer;
  fingerprintSecret: Buffer;
}

export interface UpdateIdentityInput {
  nidHolderName: string;
  nidNumber: string;
}
