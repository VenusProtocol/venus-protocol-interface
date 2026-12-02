import { BORROW_KEY_PREFIX, SUPPLY_KEY_PREFIX } from '../constants';

export const parseSeriesKey = (key: string) => {
  if (key.startsWith(SUPPLY_KEY_PREFIX)) {
    return { side: 'supply' as const, marketAddress: key.slice(SUPPLY_KEY_PREFIX.length) };
  }
  if (key.startsWith(BORROW_KEY_PREFIX)) {
    return { side: 'borrow' as const, marketAddress: key.slice(BORROW_KEY_PREFIX.length) };
  }
  return null;
};
