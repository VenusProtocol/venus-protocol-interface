import type { ApiRiskDashboardScenario } from 'clients/api';
import { ButtonGroup, Slider } from 'components';
import { useTranslation } from 'libs/translations';
import { MAX_DRAWDOWN_PERCENTAGE, SCENARIOS } from './constants';

export interface DrawdownControlsProps {
  scenario: ApiRiskDashboardScenario;
  onScenarioChange: (scenario: ApiRiskDashboardScenario) => void;
  drawdownPercentage: number;
  onDrawdownPercentageChange: (drawdownPercentage: number) => void;
}

export const useScenarioLabels = (): Record<ApiRiskDashboardScenario, string> => {
  const { t } = useTranslation();

  return {
    all: t('drawdownControls.scenarios.all'),
    bnb: t('drawdownControls.scenarios.bnb'),
    btc: t('drawdownControls.scenarios.btc'),
    eth: t('drawdownControls.scenarios.eth'),
    stablecoin: t('drawdownControls.scenarios.stablecoin'),
  };
};

export const DrawdownControls: React.FC<DrawdownControlsProps> = ({
  scenario,
  onScenarioChange,
  drawdownPercentage,
  onDrawdownPercentageChange,
}) => {
  const { t } = useTranslation();
  const scenarioLabels = useScenarioLabels();

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-b2r text-secondary">{t('drawdownControls.assetClass')}</span>
        <ButtonGroup
          className="max-w-full overflow-x-auto scrollbar-hidden"
          buttonLabels={SCENARIOS.map(scenarioKey => scenarioLabels[scenarioKey])}
          activeButtonIndex={SCENARIOS.indexOf(scenario)}
          onButtonClick={index => onScenarioChange(SCENARIOS[index])}
          ariaLabel={t('drawdownControls.assetClass')}
        />
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <div className="flex justify-between text-b2r text-secondary">
          <span>{t('drawdownControls.drawdown')}</span>
          <span className="text-b1s text-primary">{drawdownPercentage}%</span>
        </div>
        <Slider
          value={drawdownPercentage}
          onChange={onDrawdownPercentageChange}
          max={MAX_DRAWDOWN_PERCENTAGE}
          step={1}
          valueIndicatorLabel={`${drawdownPercentage}%`}
        />
      </div>
    </div>
  );
};
