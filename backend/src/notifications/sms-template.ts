export const smsTemplate = {
    parcelRegistered(trackingCode: string): string{
        return `Your parcel has been registered successfully. Tracking code: ${trackingCode}.`
    },

    parcelDeparted(trackingCode: string): string{
        return `Your parcel ${trackingCode} is now in transit`
    },

    parcelArrived(trackingCode: string): string{
        return `Your parcel ${trackingCode} has arrived and is ready for collection. please visit the Protoa stations.`
    },
    
    parcelCollected(trackingCode: string): string{
        return `Your parcel ${trackingCode} has been collected successfully. Thank you for trusting us.`
    }
}