import { SMART_DCA_INDEXER_DELAY_MS } from 'constants/smartDca';

import { invalidateSmartDcaQueryKeys } from './invalidateSmartDcaQueryKeys';

export const invalidateSmartDcaQueries = () => {
  invalidateSmartDcaQueryKeys();
  // The API indexes confirmed txs a moment later
  setTimeout(invalidateSmartDcaQueryKeys, SMART_DCA_INDEXER_DELAY_MS);
};
