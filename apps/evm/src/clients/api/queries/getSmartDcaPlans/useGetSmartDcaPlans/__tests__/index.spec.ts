import { waitFor } from '@testing-library/react';
import { tokens } from '@venusprotocol/chains';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { smartDcaPairsResponse, smartDcaPlansResponse } from '__mocks__/models/smartDca';
import { useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useGetTokens } from 'libs/tokens';
import { renderHook } from 'testUtils/render';
import { ChainId } from 'types';
import { restService } from 'utilities/restService';

import { useGetSmartDcaPlans } from '..';

vi.mock('utilities/restService');

const PAIRS_ENDPOINT = '/smart-dca/pairs';

const mockRestService = ({ pairsData }: { pairsData: unknown }) =>
  (restService as Mock).mockImplementation(async ({ endpoint }: { endpoint: string }) =>
    endpoint === PAIRS_ENDPOINT
      ? { status: 200, data: pairsData }
      : { status: 200, data: smartDcaPlansResponse },
  );

const getPlansRequests = () =>
  (restService as Mock).mock.calls.filter(([{ endpoint }]) => endpoint !== PAIRS_ENDPOINT);

describe('useGetSmartDcaPlans', () => {
  beforeEach(() => {
    (useIsFeatureEnabled as Mock).mockImplementation(({ name }) => name === 'smartDca');
    (useGetTokens as Mock).mockImplementation(() => tokens[ChainId.BSC_TESTNET]);
  });

  it('returns the summary and the plans, requesting the plans once', async () => {
    mockRestService({ pairsData: smartDcaPairsResponse });

    const { result } = renderHook(() =>
      useGetSmartDcaPlans({ accountAddress: fakeAccountAddress }),
    );

    await waitFor(() => expect(result.current.data?.plans?.length).toBeGreaterThan(0));

    expect(result.current.data?.summary.depositedCents?.toFixed()).toBe('2900000');
    expect(getPlansRequests()).toHaveLength(1);
  });

  it('returns the summary without the plans when the pairs fail to load', async () => {
    mockRestService({ pairsData: { error: 'Internal error' } });

    const { result } = renderHook(() =>
      useGetSmartDcaPlans({ accountAddress: fakeAccountAddress }),
    );

    await waitFor(() =>
      expect(result.current.data?.summary.depositedCents?.toFixed()).toBe('2900000'),
    );

    expect((restService as Mock).mock.calls.map(([{ endpoint }]) => endpoint)).toContain(
      PAIRS_ENDPOINT,
    );
    expect(result.current.data?.plans).toBeUndefined();
  });
});
