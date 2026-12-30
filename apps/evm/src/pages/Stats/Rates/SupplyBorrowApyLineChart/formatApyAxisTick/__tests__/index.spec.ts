import { formatApyAxisTick } from '..';

describe('formatApyAxisTick', () => {
  it.each([
    { percentage: 0, expected: '0%' },
    { percentage: 0.00015, expected: '0.00015%' },
    { percentage: 0.00045000000000000004, expected: '0.00045%' },
    { percentage: 0.025, expected: '0.025%' },
    { percentage: 4.5, expected: '4.5%' },
    { percentage: 3500, expected: '3.5K%' },
    { percentage: 10500, expected: '10.5K%' },
    { percentage: 4e41, expected: '4E41%' },
  ])('formats $percentage as $expected', ({ percentage, expected }) => {
    expect(formatApyAxisTick(percentage)).toBe(expected);
  });
});
