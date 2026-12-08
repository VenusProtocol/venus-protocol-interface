import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { DebtTooltip } from '..';

const datum = {
  marketAddress: '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE',
  label: 'VAI',
  attributedDebtUsdCents: '150',
  attributedDebtDollars: 1.5,
};

describe('DebtTooltip', () => {
  it('shows the asset and its attributed debt', () => {
    renderComponent(<DebtTooltip active payload={[{ payload: datum }]} />);

    expect(screen.getByText('VAI')).toBeInTheDocument();
    expect(screen.getByText('$1.5')).toBeInTheDocument();
  });

  it('renders nothing when inactive', () => {
    const { container } = renderComponent(<DebtTooltip payload={[{ payload: datum }]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
