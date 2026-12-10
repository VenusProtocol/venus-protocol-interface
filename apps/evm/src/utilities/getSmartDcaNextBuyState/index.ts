import type { SmartDcaNextBuyState } from 'types';

export interface GetSmartDcaNextBuyStateInput {
  isPaused: boolean;
  isCompleted: boolean;
  isBuying: boolean;
}

export const getSmartDcaNextBuyState = ({
  isPaused,
  isCompleted,
  isBuying,
}: GetSmartDcaNextBuyStateInput): SmartDcaNextBuyState => {
  if (isCompleted) {
    return 'completed';
  }

  if (isPaused) {
    return 'paused';
  }

  return isBuying ? 'buying' : 'scheduled';
};
