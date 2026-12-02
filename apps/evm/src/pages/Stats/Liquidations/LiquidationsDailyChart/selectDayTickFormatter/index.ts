import { ONE_DAY_MS } from 'constants/time';
import { formatDayShort } from '../../../formatDayShort';
import { formatMonthWithYear } from '../formatMonthWithYear';

const MAX_DAY_LABEL_SPAN_DAYS = 90;

export const selectDayTickFormatter = (series: { day: string }[]) => {
  const firstDay = series[0]?.day;
  const lastDay = series[series.length - 1]?.day;

  if (!firstDay || !lastDay) {
    return formatDayShort;
  }

  const spanDays = (Date.parse(lastDay) - Date.parse(firstDay)) / ONE_DAY_MS;

  return spanDays > MAX_DAY_LABEL_SPAN_DAYS ? formatMonthWithYear : formatDayShort;
};
