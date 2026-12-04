import type { SmsProvider} from "./sms-provider.ts";
import { smsTemplate } from "./sms-template.ts";

export class SmsService {
    private readonly provider: SmsProvider;

    
    constructor(provider: SmsProvider) {
        this.provider = provider
    }

    async parcelRegistered(to: string, trackingCode: string): Promise<void>{
        await this.provider.send({
            to,
            message: smsTemplate.parcelRegistered(trackingCode)
        });
    }

    async parcelDeparted(to: string, trackingCode: string): Promise<void>{
        await this.provider.send({
            to,
            message: smsTemplate.parcelDeparted(trackingCode)
        });
    }

    async parcelArrived(to: string, trackingCode: string): Promise<void>{
        await this.provider.send({
            to,
            message: smsTemplate.parcelArrived(trackingCode)
        });
    }

    async parcelcollected(to: string, trackingCode: string): Promise<void>{
        await this.provider.send({
            to,
            message: smsTemplate.parcelCollected(trackingCode)
        });
    }
}