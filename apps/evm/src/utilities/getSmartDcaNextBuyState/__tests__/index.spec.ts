import { getSmartDcaNextBuyState } from '..';

describe('getSmartDcaNextBuyState', () => {
  it('shows completed before any other state', () => {
    expect(getSmartDcaNextBuyState({ isPaused: true, isCompleted: true, isBuying: true })).toBe(
      'completed',
    );
  });

  it('shows paused while the protocol is paused', () => {
    expect(getSmartDcaNextBuyState({ isPaused: true, isCompleted: false, isBuying: true })).toBe(
      'paused',
    );
  });

  it('shows buying or scheduled otherwise', () => {
    expect(getSmartDcaNextBuyState({ isPaused: false, isCompleted: false, isBuying: true })).toBe(
      'buying',
    );
    expect(getSmartDcaNextBuyState({ isPaused: false, isCompleted: false, isBuying: false })).toBe(
      'scheduled',
    );
  });
});
