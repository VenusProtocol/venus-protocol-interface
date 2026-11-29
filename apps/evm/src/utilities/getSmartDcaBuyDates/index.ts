export interface GetSmartDcaBuyDatesInput {
  firstBuyDate: Date;
  count: number;
}

export const getSmartDcaBuyDates = ({ firstBuyDate, count }: GetSmartDcaBuyDatesInput) =>
  Array.from(
    { length: count },
    (_, index) =>
      new Date(
        Date.UTC(
          firstBuyDate.getUTCFullYear(),
          firstBuyDate.getUTCMonth() + index,
          firstBuyDate.getUTCDate(),
          firstBuyDate.getUTCHours(),
          firstBuyDate.getUTCMinutes(),
        ),
      ),
  );
