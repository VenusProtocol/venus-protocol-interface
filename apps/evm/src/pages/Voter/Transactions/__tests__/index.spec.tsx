import { screen } from '@testing-library/react';

import fakeAddress from '__mocks__/models/address';
import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';

import { Transactions } from '..';

describe('Transactions', () => {
  it('says there are no votes when the voter has none', () => {
    renderComponent(<Transactions address={fakeAddress} voterTransactions={[]} />);

    expect(screen.getByText(en.voterDetail.noVotes)).toBeInTheDocument();
  });

  it('does not say there are no votes while they are loading', () => {
    renderComponent(<Transactions address={fakeAddress} voterTransactions={undefined} />);

    expect(screen.queryByText(en.voterDetail.noVotes)).not.toBeInTheDocument();
  });
});
