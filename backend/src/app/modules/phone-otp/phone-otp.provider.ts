import type { SmsProvider } from "./phone-otp.interface";

export class UnavailableSmsProvider implements SmsProvider {
  async sendOtp(): Promise<void> {
    throw new Error("SMS provider is not configured");
  }
}

export class InMemorySmsProvider implements SmsProvider {
  readonly deliveries: Array<{ phoneNumber: string; code: string; expiresInSeconds: number }> = [];
  async sendOtp(input: { phoneNumber: string; code: string; expiresInSeconds: number }): Promise<void> {
    this.deliveries.push({ ...input });
  }
}

export const createSmsProvider = (): SmsProvider => new UnavailableSmsProvider();
