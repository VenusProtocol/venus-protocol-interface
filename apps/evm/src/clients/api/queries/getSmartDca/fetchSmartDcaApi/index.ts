import { VError } from 'libs/errors';
import type { ChainId } from 'types';
import { restService } from 'utilities';

export interface FetchSmartDcaApiInput {
  endpoint: string;
  chainId: ChainId;
  isNotFoundAllowed?: boolean;
}

export const fetchSmartDcaApi = async <TResponse>({
  endpoint,
  chainId,
  isNotFoundAllowed = false,
}: FetchSmartDcaApiInput) => {
  const response = await restService<TResponse>({
    endpoint,
    method: 'GET',
    params: { chainId },
  });

  if (isNotFoundAllowed && response.status === 404) {
    return undefined as TResponse;
  }

  const payload = response.data;

  if (payload && typeof payload === 'object' && 'error' in payload) {
    throw new VError({
      type: 'unexpected',
      code: 'somethingWentWrong',
      data: { exception: payload.error },
    });
  }

  if (!payload) {
    throw new VError({ type: 'unexpected', code: 'somethingWentWrong' });
  }

  return payload as TResponse;
};
