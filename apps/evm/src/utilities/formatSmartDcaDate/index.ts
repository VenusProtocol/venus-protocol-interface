export type SmartDcaDateFormat =
  | 'dateTime'
  | 'weekdayDateTime'
  | 'fullDate'
  | 'fullDateTime'
  | 'shortDate'
  | 'time';

const OPTIONS: Record<SmartDcaDateFormat, Intl.DateTimeFormatOptions> = {
  dateTime: {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
  },
  weekdayDateTime: {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
  },
  fullDate: { month: 'short', day: 'numeric', year: 'numeric' },
  fullDateTime: {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'shortOffset',
  },
  shortDate: { month: 'short', day: 'numeric' },
  time: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'shortOffset' },
};

export const formatSmartDcaDate = (date: Date, format: SmartDcaDateFormat) =>
  new Intl.DateTimeFormat('en-US', OPTIONS[format]).format(date);
