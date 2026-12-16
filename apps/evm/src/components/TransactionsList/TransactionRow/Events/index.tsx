import { cn } from '@venusprotocol/ui';

import { useTranslation } from 'libs/translations';
import type { Tx } from 'types';
import { Event, type EventProps } from './Event';
import { formatToLiquidityHubTxEvents } from './formatToLiquidityHubTxEvents';
import { formatToMarketTxEvents } from './formatToMarketTxEvents';
import { formatToSmartDcaTxEvents } from './formatToSmartDcaTxEvents';
import { formatToTradeTxEvents } from './formatToTradeTxEvents';

export interface EventsProps {
  transaction: Tx;
}

export const Events: React.FC<EventsProps> = ({ transaction }) => {
  const { t, Trans } = useTranslation();

  let events: EventProps[];

  if ('assetToken' in transaction) {
    events = formatToSmartDcaTxEvents({ transaction, t });
  } else if ('vhToken' in transaction) {
    events = formatToLiquidityHubTxEvents({
      transaction,
      t,
    });
  } else if ('vToken' in transaction) {
    events = formatToMarketTxEvents({ Trans, transaction });
  } else {
    events = formatToTradeTxEvents({ transaction });
  }

  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      {events.map((event, index) => (
        <Event
          key={`${event.title}-${event.description}-${event.token?.address}`}
          className={
            index === events.length - 1
              ? cn(events.length === 1 && 'sm:col-span-3', events.length === 2 && 'sm:col-span-2')
              : undefined
          }
          {...event}
        />
      ))}
    </div>
  );
};
