export function shorten(text: string, max = 20): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}.`;
}

export function registeredMessage(message: {
  station: string;
  senderName: string;
  trackingCode: string;
}): string {
  return (
    `A parcel from ${shorten(message.senderName)} is registered at ${shorten(message.station, 30)}.` +
    ` Code ${message.trackingCode}. We will text you when it leaves and when it arrives. `
  );
}
export function departedMessage(message: {
  station: string;
  destination: string;
  trackingCode: string;
  vehicleNumber: string;
}): string {
  return (
    `Your parcel ${message.trackingCode} has left ${shorten(message.station, 30)} for ` +
    `${shorten(message.destination)} on ${shorten(message.vehicleNumber)}. We will text you when it arrives.`
  );
}
export function arrivedMessage(message: {
  destination: string;
  trackingCode: string;
}): string {
  return (
    `Your parcel ${message.trackingCode} has arrived at ${shorten(message.destination)}. ` +
    `Please bring your tracking code and vehicle number to collect it.`
  );
}
