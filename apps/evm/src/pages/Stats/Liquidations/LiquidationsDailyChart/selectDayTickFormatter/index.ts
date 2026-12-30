import { ONE_DAY_MS } from 'constants/time';
import { formatDayShort } from '../../../formatDayShort';
import { formatDayWithTime } from '../formatDayWithTime';
import { formatMonthWithYear } from '../formatMonthWithYear';

const MAX_DAY_LABEL_SPAN_DAYS = 90;

export interface SelectDayTickFormatterInput {
  series: { day: string }[];
  languageTag: string;
  withTime?: boolean;
}

export const selectDayTickFormatter = ({
  series,
  languageTag,
  withTime = false,
}: SelectDayTickFormatterInput) => {
  if (withTime) {
    return (day: string) => formatDayWithTime({ day, languageTag });
  }

  const firstDay = series[0]?.day;
  const lastDay = series[series.length - 1]?.day;
  const spanDays =
    firstDay && lastDay ? (Date.parse(lastDay) - Date.parse(firstDay)) / ONE_DAY_MS : 0;
  const formatDay = spanDays > MAX_DAY_LABEL_SPAN_DAYS ? formatMonthWithYear : formatDayShort;

  return (day: string) => formatDay({ day, languageTag });
};
