import { SMART_DCA_INDEXER_RETRY_DELAYS_MS } from 'constants/smartDca';

import { invalidateSmartDcaQueryKeys } from './invalidateSmartDcaQueryKeys';

export const invalidateSmartDcaQueries = async () => {
  SMART_DCA_INDEXER_RETRY_DELAYS_MS.forEach(delayMs =>
    setTimeout(invalidateSmartDcaQueryKeys, delayMs),
  );

  await invalidateSmartDcaQueryKeys();
};
