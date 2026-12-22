export interface FormatTooltipDateInput {
  timestampMs: number;
  languageTag: string;
  // Rates points are every 4 hours, so their tooltips show the time too
  withTime?: boolean;
}

// Show the UTC day because daily points are at UTC midnight
export const formatTooltipDate = ({ timestampMs, languageTag, withTime }: FormatTooltipDateInput) =>
  new Date(timestampMs).toLocaleString(languageTag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(withTime && {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'short',
    }),
    timeZone: 'UTC',
    calendar: 'gregory',
  });
