export interface FormatDayWithTimeInput {
  day: string;
  languageTag: string;
}

export const formatDayWithTime = ({ day, languageTag }: FormatDayWithTimeInput) =>
  new Date(day).toLocaleString(languageTag, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
    calendar: 'gregory',
  });
