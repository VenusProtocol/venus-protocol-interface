import { queryClient } from 'clients/api/queryClient';
import FunctionKey from 'constants/functionKey';

export const invalidateSmartDcaQueryKeys = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PAIRS] }),
    queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PLANS] }),
    queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_SMART_DCA_PLAN] }),
    queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_ACCOUNT_TRANSACTION_HISTORY] }),
    queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_BALANCE_OF] }),
    queryClient.invalidateQueries({ queryKey: [FunctionKey.GET_TOKEN_BALANCES] }),
  ]);
