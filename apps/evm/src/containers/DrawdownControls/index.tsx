import type { ApiRiskDashboardScenario } from 'clients/api';
import { ButtonGroup, Select, Slider } from 'components';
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

  const handleScenarioSelectChange = (value: string | number) => {
    const selectedScenario = SCENARIOS.find(scenarioKey => scenarioKey === value);

    if (selectedScenario) {
      onScenarioChange(selectedScenario);
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-8">
      <div className="flex flex-col gap-2">
        <span className="text-b1s text-secondary">{t('drawdownControls.assetClass')}</span>

        <Select
          className="sm:hidden"
          size="small"
          value={scenario}
          options={SCENARIOS.map(scenarioKey => ({
            value: scenarioKey,
            label: scenarioLabels[scenarioKey],
          }))}
          onChange={handleScenarioSelectChange}
        />

        <ButtonGroup
          className="hidden max-w-full overflow-x-auto scrollbar-hidden sm:flex"
          buttonSize="sm"
          buttonLabels={SCENARIOS.map(scenarioKey => scenarioLabels[scenarioKey])}
          activeButtonIndex={SCENARIOS.indexOf(scenario)}
          onButtonClick={index => onScenarioChange(SCENARIOS[index])}
          ariaLabel={t('drawdownControls.assetClass')}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex justify-between text-b1s">
          <span className="text-secondary">{t('drawdownControls.drawdown')}</span>
          <span className="text-primary">{drawdownPercentage}%</span>
        </div>

        <div className="flex h-9 items-center">
          <Slider
            value={drawdownPercentage}
            onChange={onDrawdownPercentageChange}
            max={MAX_DRAWDOWN_PERCENTAGE}
            step={1}
            valueIndicatorLabel={`${drawdownPercentage}%`}
          />
        </div>
      </div>
    </div>
  );
};
