const MOCK_TRANSACTION_DELAY_MS = 1500;

export const waitForSmartDcaMockTransaction = () =>
  new Promise<void>(resolve => setTimeout(resolve, MOCK_TRANSACTION_DELAY_MS));
