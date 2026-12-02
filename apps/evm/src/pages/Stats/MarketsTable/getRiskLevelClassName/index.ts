export interface GetRiskLevelClassNameInput {
  fraction: number | null;
  warningFraction: number;
  dangerFraction: number;
}

export const getRiskLevelClassName = ({
  fraction,
  warningFraction,
  dangerFraction,
}: GetRiskLevelClassNameInput) => {
  if (fraction === null || fraction < warningFraction) {
    return undefined;
  }

  return fraction >= dangerFraction ? 'text-danger' : 'text-warning';
};
