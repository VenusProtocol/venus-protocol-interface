import { formatDateLabel } from '../formatDateLabel';

export interface FormatDayShortInput {
  day: string;
  languageTag: string;
}

export const formatDayShort = ({ day, languageTag }: FormatDayShortInput) =>
  formatDateLabel({ timestampMs: Date.parse(day), languageTag });
