export interface SmsProvider {
  send(message: {
    to: string;
    body: string;
  }): Promise<{ providerMessageId: string }>;
}
