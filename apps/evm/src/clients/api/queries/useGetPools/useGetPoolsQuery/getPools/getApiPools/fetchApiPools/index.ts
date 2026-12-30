import { VError } from 'libs/errors';
import type { ChainId } from 'types';
import { restService } from 'utilities/restService';
import type { ApiTokenMetadata, GetApiPoolsResponse } from '..';
import { formatPointDistribution } from '../pointDistributions';

export const fetchApiPools = async ({ chainId }: { chainId: ChainId }) => {
  const response = await restService<GetApiPoolsResponse>({
    endpoint: '/pools',
    method: 'GET',
    params: {
      chainId,
    },
  });

  const payload = response.data;

  if (!payload) {
    throw new VError({
      type: 'unexpected',
      code: 'somethingWentWrong',
      data: {
        exception: 'Could not fetch pools from API',
      },
    });
  }

  if (payload && 'error' in payload) {
    throw new VError({
      type: 'unexpected',
      code: 'somethingWentWrong',
      data: {
        exception: payload.error,
      },
    });
  }

  const tokenMetadatas = payload.tokens || [];
  const tokenMetadataMapping = tokenMetadatas.reduce<{
    [address: string]: ApiTokenMetadata;
  }>(
    (acc, tokenMetadata) => ({
      ...acc,
      [tokenMetadata.address.toLowerCase()]: tokenMetadata,
    }),
    {},
  );

  const pools = (payload?.result || []).map(pool => ({
    ...pool,
    markets: pool.markets.map(market => ({
      ...market,
      pointsDistributions: market.pointsDistributions.map(pd => formatPointDistribution(pd)),
    })),
  }));

  return {
    pools,
    tokenMetadataMapping,
  };
};
