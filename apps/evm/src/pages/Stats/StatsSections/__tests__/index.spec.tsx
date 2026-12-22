import { en } from 'libs/translations';
import { renderComponent } from 'testUtils/render';

import { StatsSections } from '..';

const FailingSection = () => {
  throw new Error('Cannot read properties of null');
};

describe('StatsSections', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('shows an error in place of the failing section and keeps the other sections', () => {
    const { getByText } = renderComponent(
      <StatsSections>
        <div>first section</div>
        <FailingSection />
        <div>last section</div>
      </StatsSections>,
    );

    expect(getByText('first section')).toBeInTheDocument();
    expect(getByText(en.errorState.defaultMessage)).toBeInTheDocument();
    expect(getByText('last section')).toBeInTheDocument();
  });
});
