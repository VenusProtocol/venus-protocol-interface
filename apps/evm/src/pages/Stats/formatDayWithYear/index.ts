import { formatTooltipDate } from '../formatTooltipDate';

export interface FormatDayWithYearInput {
  day: string;
  languageTag: string;
}

export const formatDayWithYear = ({ day, languageTag }: FormatDayWithYearInput) =>
  formatTooltipDate({ timestampMs: Date.parse(day), languageTag });
