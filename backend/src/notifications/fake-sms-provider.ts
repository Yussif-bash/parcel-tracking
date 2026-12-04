import type { SmsMessage, SmsProvider } from "./sms-provider.ts";

export class FakeSmsProvider implements SmsProvider{
    readonly messages: SmsMessage[] = [];

    shouldFail = false;

    async send(message: SmsMessage): Promise<void> {
        if(this.shouldFail){
            throw new Error("Sms delivery failed");
        }

        this.messages.push(message)
    }
}