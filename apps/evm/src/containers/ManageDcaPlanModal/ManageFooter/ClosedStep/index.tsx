import { Button } from '@venusprotocol/ui';

import { useTranslation } from 'libs/translations';

export interface ClosedStepProps {
  text: string;
  onClose: () => void;
}

export const ClosedStep: React.FC<ClosedStepProps> = ({ text, onClose }) => {
  const { t } = useTranslation();

  return (
    <>
      <p className="text-sm text-secondary">{text}</p>
      <Button className="min-w-34 px-6" onClick={onClose}>
        {t('smartDca.manage.backToPlans')}
      </Button>
    </>
  );
};
