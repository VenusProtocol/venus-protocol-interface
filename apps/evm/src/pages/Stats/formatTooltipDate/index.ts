export interface FormatTooltipDateInput {
  timestampMs: number;
  languageTag: string;
}

// Show the UTC day because daily points are at UTC midnight
export const formatTooltipDate = ({ timestampMs, languageTag }: FormatTooltipDateInput) =>
  new Date(timestampMs).toLocaleDateString(languageTag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
    calendar: 'gregory',
  });
