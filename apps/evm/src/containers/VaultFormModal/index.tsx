import { Modal, Spinner } from 'components';
import { Link } from 'containers/Link';
import { useAnalytics } from 'libs/analytics';
import { useTranslation } from 'libs/translations';
import { useEffect, useState } from 'react';

export const VAULT_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScZ1VclvRFGKeViCFRRk2WaqNZYKRMnQI-fseO5SqvuOHWE2g/viewform';

export interface VaultFormModalProps {
  isOpen: boolean;
  handleClose: () => void;
}

export const VaultFormModal: React.FC<VaultFormModalProps> = ({ isOpen, handleClose }) => {
  const { t, Trans } = useTranslation();
  const { captureAnalyticEvent } = useAnalytics();
  const [isLoading, setIsLoading] = useState(true);

  const close = () => {
    captureAnalyticEvent('vault_request_modal_closed', {});
    setIsLoading(true);
    handleClose();
  };

  useEffect(() => {
    if (isOpen) {
      captureAnalyticEvent('vault_request_modal_viewed', {});
    }
  }, [isOpen, captureAnalyticEvent]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <Modal isOpen={isOpen} handleClose={close} title={t('vault.borrowerForm.modalTitle')}>
      <div className="relative h-[calc(100dvh-12rem)] overflow-hidden rounded-lg">
        {isLoading && <Spinner className="absolute inset-0 m-auto" />}

        <iframe
          src={`${VAULT_FORM_URL}?embedded=true`}
          title={t('vault.borrowerForm.iframeTitle')}
          className="size-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoading(false)}
        />
      </div>

      <p className="mt-3 text-b1r text-secondary">
        <Trans
          i18nKey="vault.borrowerForm.fallback"
          components={{
            Link: <Link href={VAULT_FORM_URL} />,
          }}
        />
      </p>
    </Modal>
  );
};
