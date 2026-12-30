import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { SMART_DCA_INDEXER_RETRY_DELAYS_MS } from 'constants/smartDca';

import { invalidateSmartDcaQueries } from '..';

describe('invalidateSmartDcaQueries', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('refetches Smart DCA data again while the API indexes the transaction', () => {
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    invalidateSmartDcaQueries();

    const getPlansCalls = () =>
      invalidateQueriesSpy.mock.calls.filter(
        ([filters]) => filters?.queryKey?.[0] === FunctionKey.GET_SMART_DCA_PLANS,
      ).length;

    expect(getPlansCalls()).toBe(1);

    SMART_DCA_INDEXER_RETRY_DELAYS_MS.reduce((elapsedMs, delayMs, index) => {
      vi.advanceTimersByTime(delayMs - elapsedMs);
      expect(getPlansCalls()).toBe(index + 2);
      return delayMs;
    }, 0);
  });
});
