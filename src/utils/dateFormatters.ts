function getOrdinalSuffix(day: number) {
  if (day >= 11 && day <= 13) {
    return "th";
  }

  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/New_York",
  }).format(new Date(value));
}

export function formatDateHeading(value: string) {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "America/New_York",
  }).formatToParts(date);
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const dayValue = Number(parts.find((part) => part.type === "day")?.value ?? "0");

  return `${month} ${dayValue}${getOrdinalSuffix(dayValue)}`;
}

export function getDateKey(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "America/New_York",
  }).format(new Date(value));
}
