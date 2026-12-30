import { useEffect, useState } from 'react';

import type { SmartDcaConfig, SmartDcaPair } from 'types';

import { NewPlanDialog } from './NewPlanDialog';

export interface NewDcaPlanModalValues {
  pairId: number;
  amount?: string;
  months?: string;
}

export interface NewDcaPlanModalProps {
  isOpen: boolean;
  pairs: SmartDcaPair[];
  config: SmartDcaConfig;
  initialValues: NewDcaPlanModalValues;
  handleClose: () => void;
}

export const NewDcaPlanModal: React.FC<NewDcaPlanModalProps> = ({
  isOpen,
  pairs,
  config,
  initialValues,
  handleClose,
}) => {
  const [pairId, setPairId] = useState(initialValues.pairId);
  const pair = pairs.find(item => item.pairId === pairId);

  // Close rather than switch to another pair
  useEffect(() => {
    if (!pair) {
      handleClose();
    }
  }, [pair, handleClose]);

  if (!pair) {
    return undefined;
  }

  return (
    <NewPlanDialog
      isOpen={isOpen}
      pair={pair}
      pairs={pairs}
      config={config}
      initialAmount={initialValues.amount}
      initialMonths={initialValues.months}
      onPairChange={setPairId}
      handleClose={handleClose}
    />
  );
};
