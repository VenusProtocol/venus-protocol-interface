export const BAR_ROW_HEIGHT_PX = 28;
export const WRAPPED_BAR_ROW_HEIGHT_PX = 36;
export const X_AXIS_HEIGHT_PX = 40;
export const MARKET_LABEL_AXIS_GAP_PX = 14;
export const TOP_ASSET_COUNT = 10;
export const ROWS_PER_PAGE = 10;

export const BAR_CHART_MARGIN = { top: 0, left: 0, right: 24, bottom: 0 };

// Delisted BNB Chain markets that the token list leaves out; old liquidations still use them
export const DELISTED_MARKET_SYMBOLS: Record<string, string> = {
  '0x78366446547D062f45b4C0f320cDaa6d710D87bb': 'UST',
  '0xb91A659E88B51474767CD97EF3196A3e7cEDD2c8': 'LUNA',
};
