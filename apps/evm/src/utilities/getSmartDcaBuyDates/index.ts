export interface GetSmartDcaBuyDatesInput {
  firstBuyDate: Date;
  count: number;
}

export const getSmartDcaBuyDates = ({ firstBuyDate, count }: GetSmartDcaBuyDatesInput) =>
  Array.from({ length: count }, (_, index) => {
    const year = firstBuyDate.getUTCFullYear();
    const month = firstBuyDate.getUTCMonth() + index;
    const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    return new Date(
      Date.UTC(
        year,
        month,
        Math.min(firstBuyDate.getUTCDate(), lastDayOfMonth),
        firstBuyDate.getUTCHours(),
        firstBuyDate.getUTCMinutes(),
      ),
    );
  });
