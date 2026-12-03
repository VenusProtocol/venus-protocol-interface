import type { PublicClient } from 'viem';

import { getSpokeInterestRateModelKinks } from '..';

const jumpRateVToken = '0x000000000000000000000000000000000000000A';
const sharedJumpRateVToken = '0x000000000000000000000000000000000000000b';
const twoKinksVToken = '0x000000000000000000000000000000000000000C';
const whitePaperVToken = '0x000000000000000000000000000000000000000D';
const failedVToken = '0x000000000000000000000000000000000000000E';

const jumpRateModel = '0x0000000000000000000000000000000000000001';
const twoKinksModel = '0x0000000000000000000000000000000000000002';
const whitePaperModel = '0x0000000000000000000000000000000000000003';

const success = <T>(result: T) => ({ status: 'success' as const, result });
const failure = { status: 'failure' as const, error: new Error('reverted') };

describe('getSpokeInterestRateModelKinks', () => {
  it('reads kink, falls back to KINK_1 and skips models without a kink', async () => {
    const multicallMock = vi
      .fn()
      .mockResolvedValueOnce([
        success(jumpRateModel),
        success(jumpRateModel),
        success(twoKinksModel),
        success(whitePaperModel),
        failure,
      ])
      .mockImplementation(async ({ contracts }: { contracts: { functionName: string }[] }) =>
        contracts[0].functionName === 'kink'
          ? [success(900000000000000000n), failure, failure]
          : [failure, success(800000000000000000n), failure],
      );

    const { kinkPercentages } = await getSpokeInterestRateModelKinks({
      publicClient: { multicall: multicallMock } as unknown as PublicClient,
      vTokenAddresses: [
        jumpRateVToken,
        sharedJumpRateVToken,
        twoKinksVToken,
        whitePaperVToken,
        failedVToken,
      ],
    });

    expect(multicallMock).toHaveBeenCalledTimes(3);
    expect(multicallMock.mock.calls[1][0].contracts).toHaveLength(3);
    expect(kinkPercentages).toEqual({
      [jumpRateVToken.toLowerCase()]: 90,
      [sharedJumpRateVToken.toLowerCase()]: 90,
      [twoKinksVToken.toLowerCase()]: 80,
    });
  });
});
