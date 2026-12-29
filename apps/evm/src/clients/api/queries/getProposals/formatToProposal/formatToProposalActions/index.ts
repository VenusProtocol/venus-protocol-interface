import type { ProposalAction } from 'types';
import type { ApiProposalAction } from '../../types';

export const formatToProposalActions = ({ actions }: { actions: ApiProposalAction[] }) =>
  actions.map<ProposalAction>(
    ({ calldata, signature, valueMantissa, targetAddress }, actionIndex) => ({
      actionIndex,
      signature,
      value: valueMantissa,
      target: targetAddress,
      callData: calldata,
    }),
  );
