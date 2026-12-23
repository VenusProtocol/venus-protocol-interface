import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';

import { SunsetModal } from '..';

describe('SunsetModal', () => {
  it('tells when support for the chain ends', () => {
    renderComponent(<SunsetModal />);

    expect(screen.getByText(/^Support for this chain ends on Jan 18, 2027\./)).toBeInTheDocument();
  });
});
