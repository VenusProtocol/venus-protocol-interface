import { FOUR_HOURS_MS } from '../constants';

export interface FormatPeriodInput {
  startsAt: string;
  languageTag: string;
}

export const formatPeriod = ({ startsAt, languageTag }: FormatPeriodInput) => {
  const startMs = Date.parse(startsAt);

  return new Intl.DateTimeFormat(languageTag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
    timeZone: 'UTC',
    calendar: 'gregory',
  }).formatRange(startMs, startMs + FOUR_HOURS_MS);
};
