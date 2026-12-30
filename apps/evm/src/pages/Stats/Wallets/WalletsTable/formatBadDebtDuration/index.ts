import { ONE_DAY_MS } from 'constants/time';

export const formatBadDebtDuration = (startedAt: string | null, isFloor: boolean) => {
  if (!startedAt) {
    return '-';
  }
  const days = Math.floor((Date.now() - new Date(startedAt).getTime()) / ONE_DAY_MS);
  const readable = days >= 1 ? `${days}d` : '<1d';
  return isFloor ? `≥ ${readable}` : readable;
};
