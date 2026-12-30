export interface FormatDateLabelInput {
  timestampMs: number;
  languageTag: string;
}

// Show the UTC day because daily points are at UTC midnight
export const formatDateLabel = ({ timestampMs, languageTag }: FormatDateLabelInput) =>
  new Date(timestampMs).toLocaleDateString(languageTag, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
    calendar: 'gregory',
  });
