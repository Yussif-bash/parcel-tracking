import type { SmsMessage, SmsProvider } from "./sms-provider.ts";

export class MockSmsProvider implements SmsProvider{
    async send({to, message}: SmsMessage): Promise<void> {
        console.log("[MOCK SMS]");
        console.log("To:", to);
        console.log("message:", message);
    }
}