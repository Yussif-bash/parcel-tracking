export function getAccraDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Accra",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getAccraFormattedDate() {
  return new Intl.DateTimeFormat("en-GH", {
    timeZone: "Africa/Accra",
    weekday: "short",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export function greet(): string {
  const hours = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Accra",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
  );

  if (hours < 12) return "Morning";
  if (hours < 17) return "Afternoon";
  return "Evening";
}
