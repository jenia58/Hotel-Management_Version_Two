import type { SmsProvider } from "./phone-otp.interface";

export class UnavailableSmsProvider implements SmsProvider {
  async sendOtp(): Promise<void> {
    throw new Error("SMS provider is not configured");
  }
}

export const createSmsProvider = (): SmsProvider => new UnavailableSmsProvider();
