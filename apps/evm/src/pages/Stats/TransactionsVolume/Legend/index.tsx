import { useTranslation } from 'libs/translations';
import { KINDS, KIND_COLOR, KIND_TRANSLATION_KEY } from '../constants';

export const Legend: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2">
      {KINDS.map(kind => {
        const bgColor = KIND_COLOR[kind];
        return (
          <div key={kind} className="flex items-center gap-2">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: `${bgColor}` }}
            />
            <span className="text-b2r text-secondary">{t(KIND_TRANSLATION_KEY[kind])}</span>
          </div>
        );
      })}
    </div>
  );
};
