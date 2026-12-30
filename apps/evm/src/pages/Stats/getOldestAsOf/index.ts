import type { ApiRiskDashboardAsOf } from 'clients/api';

export const getOldestAsOf = (asOfs: (ApiRiskDashboardAsOf | null | undefined)[]) =>
  asOfs.reduce<ApiRiskDashboardAsOf | undefined>((oldestAsOf, asOf) => {
    if (!asOf) {
      return oldestAsOf;
    }

    return !oldestAsOf ||
      new Date(asOf.blockTimestamp).getTime() < new Date(oldestAsOf.blockTimestamp).getTime()
      ? asOf
      : oldestAsOf;
  }, undefined);
