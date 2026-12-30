import { useEffect, useRef, useState } from 'react';

import { type AnalyticEventProps, useAnalytics } from 'libs/analytics';

export const SMART_DCA_AMOUNT_SET_DELAY_MS = 900;

type AmountSetEventName =
  | 'dca_preview_amount_set'
  | 'dca_create_amount_set'
  | 'dca_top_up_amount_set';

type PendingAmountSet = { maxSelected?: boolean };

export interface UseSmartDcaAmountSetEventInput<TEventName extends AmountSetEventName> {
  eventName: TEventName;
  eventProps?: Omit<AnalyticEventProps<TEventName>, 'maxSelected'>;
}

export const useSmartDcaAmountSetEvent = <TEventName extends AmountSetEventName>({
  eventName,
  eventProps,
}: UseSmartDcaAmountSetEventInput<TEventName>) => {
  const { captureAnalyticEvent } = useAnalytics();
  const captureRef = useRef(captureAnalyticEvent);
  const [pending, setPending] = useState<PendingAmountSet>();
  const eventPropsKey = eventProps && JSON.stringify(eventProps);

  useEffect(() => {
    captureRef.current = captureAnalyticEvent;
  });

  useEffect(() => {
    if (!pending) {
      return;
    }

    const timeout = setTimeout(() => {
      setPending(undefined);

      if (eventPropsKey) {
        captureRef.current(eventName, {
          ...JSON.parse(eventPropsKey),
          ...pending,
        } as AnalyticEventProps<TEventName>);
      }
    }, SMART_DCA_AMOUNT_SET_DELAY_MS);

    return () => clearTimeout(timeout);
  }, [pending, eventPropsKey, eventName]);

  const trigger = (maxSelected?: boolean) =>
    setPending(maxSelected === undefined ? {} : { maxSelected });

  const flush = () => {
    if (!pending) {
      return;
    }

    setPending(undefined);

    if (eventPropsKey) {
      captureAnalyticEvent(eventName, {
        ...JSON.parse(eventPropsKey),
        ...pending,
      } as AnalyticEventProps<TEventName>);
    }
  };

  return { trigger, flush };
};
