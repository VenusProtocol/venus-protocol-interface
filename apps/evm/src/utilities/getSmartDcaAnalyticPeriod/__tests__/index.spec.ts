import type { SmartDcaPair } from 'types';

import { getSmartDcaAnalyticPeriod } from '..';

const makePair = ({ isPaused = false, isLocked = false }) =>
  ({ isPaused, isLocked }) as SmartDcaPair;

describe('getSmartDcaAnalyticPeriod', () => {
  it('reports paused when the contract or the pair is paused', () => {
    expect(getSmartDcaAnalyticPeriod({ pair: makePair({ isLocked: true }), isPaused: true })).toBe(
      'paused',
    );
    expect(getSmartDcaAnalyticPeriod({ pair: makePair({ isPaused: true }), isPaused: false })).toBe(
      'paused',
    );
  });

  it('reports lock while a buy round is running', () => {
    expect(getSmartDcaAnalyticPeriod({ pair: makePair({ isLocked: true }), isPaused: false })).toBe(
      'lock',
    );
  });

  it('reports open otherwise', () => {
    expect(getSmartDcaAnalyticPeriod({ pair: makePair({}), isPaused: false })).toBe('open');
  });
});
