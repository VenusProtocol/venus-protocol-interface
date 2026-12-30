import { ONE_DAY_MS, ONE_MINUTE_MS } from 'constants/time';

export const getPeriodStartMs = ({ days, nowMs }: { days?: number; nowMs: number }) =>
  days === undefined
    ? undefined
    : Math.floor((nowMs - days * ONE_DAY_MS) / ONE_MINUTE_MS) * ONE_MINUTE_MS;
