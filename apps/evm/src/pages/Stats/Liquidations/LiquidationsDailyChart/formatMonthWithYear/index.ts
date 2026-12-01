export interface FormatMonthWithYearInput {
  day: string;
  languageTag: string;
}

export const formatMonthWithYear = ({ day, languageTag }: FormatMonthWithYearInput) =>
  new Date(day).toLocaleDateString(languageTag, {
    year: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    calendar: 'gregory',
  });
