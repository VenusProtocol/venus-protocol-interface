import { type GetRiskLevelClassNameInput, getRiskLevelClassName } from '../getRiskLevelClassName';
import { renderPercentageCell } from '../renderPercentageCell';

export const renderRiskLevelPercentageCell = (input: GetRiskLevelClassNameInput) => (
  <span className={getRiskLevelClassName(input)}>{renderPercentageCell(input.fraction)}</span>
);
