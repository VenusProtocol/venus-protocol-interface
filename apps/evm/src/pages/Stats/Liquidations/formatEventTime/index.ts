export interface FormatEventTimeInput {
  blockTimestamp: string;
  t: (key: string, options: { date: Date }) => string;
}

export const formatEventTime = ({ blockTimestamp, t }: FormatEventTimeInput) =>
  t('statsPage.liquidations.eventTime', { date: new Date(blockTimestamp) });
