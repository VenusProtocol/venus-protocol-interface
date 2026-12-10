import { fireEvent, screen } from '@testing-library/react';

import { PAGE_CONTAINER_ID } from 'constants/layout';
import { getSmartDcaMockData } from 'testUtils/getSmartDcaMockData';
import { renderComponent } from 'testUtils/render';
import { groupSmartDcaPlansByAsset } from 'utilities';

import { PlanGroupFooter } from '..';

describe('PlanGroupFooter', () => {
  it('keeps the page on the group when changing the plans page', async () => {
    const { plansData } = await getSmartDcaMockData();
    const [plan] = plansData.plans;
    const plans = Array.from({ length: 11 }, (_, index) => ({
      ...plan,
      planId: `${plan.planId}-${index}`,
    }));
    const [group] = groupSmartDcaPlansByAsset(plans);

    const pageContainer = document.createElement('div');
    pageContainer.id = PAGE_CONTAINER_ID;
    pageContainer.scrollTo = vi.fn();
    document.body.appendChild(pageContainer);
    const { scrollIntoView: originalScrollIntoView } = Element.prototype;
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    renderComponent(<PlanGroupFooter group={group} isOpen isPaused={false} onManage={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Go to next page' }));

    expect(pageContainer.scrollTo).not.toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    pageContainer.remove();
    Element.prototype.scrollIntoView = originalScrollIntoView;
  });
});
