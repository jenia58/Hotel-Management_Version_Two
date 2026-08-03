export interface SmsProvider {
  sendOtp(input: {
    phoneNumber: string;
    code: string;
    expiresInSeconds: number;
  }): Promise<void>;
}

export type VerifyOtpResult =
  | { outcome: "VERIFIED"; phoneNumber: string }
  | { outcome: "INVALID" }
  | { outcome: "ATTEMPTS_EXCEEDED" };

export interface PhoneOtpDependencies {
  otpSecret: string;
  smsProvider: SmsProvider;
}
