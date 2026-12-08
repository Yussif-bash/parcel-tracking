export interface SmsProvider {
  send(message: {
    to: string;
    body: string;
    reference?: string;
  }): Promise<{ providerMessageId: string }>;
}

/** The provider refused the text for a reason that retrying cannot fix, such as an invalid number. */
export class PermanentSendError extends Error {}
