import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';
import { SMART_DCA_INDEXER_DELAY_MS } from 'constants/smartDca';

const invalidateQueries = () => {
  queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PAIRS] });
  queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PLANS] });
  queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PLAN] });
  queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_ACCOUNT_TRANSACTION_HISTORY] });
  queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_BALANCE_OF] });
  queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_TOKEN_BALANCES] });
};

export const invalidateSmartDcaQueries = () => {
  invalidateQueries();
  // The API indexes confirmed txs a moment later
  setTimeout(invalidateQueries, SMART_DCA_INDEXER_DELAY_MS);
};
