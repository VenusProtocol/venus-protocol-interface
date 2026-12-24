import { cn } from '@venusprotocol/ui';
import { Delimiter } from 'components';
import { type Tab, type TabNavType, useTabs } from 'hooks/useTabs';
import { createContext, useContext, useEffect, useRef } from 'react';
import { ButtonGroup } from '../ButtonGroup';
import { TabsDepthContext, useReportActiveTab } from './ActiveTabPath';

export * from './ActiveTabPath';

export const TabsSpacingContext = createContext<'default' | 'compact'>('default');

export interface TabsProps {
  tabs: Tab[];
  variant?: 'primary' | 'secondary' | 'tertiary';
  onTabChange?: (newIndex: number) => void;
  navType?: TabNavType;
  initialActiveTabId?: string;
  activeTabId?: string;
  className?: string;
  headerClassName?: string;
  buttonClassName?: string;
  scrollActiveTabIntoView?: boolean;
}

export const Tabs = ({
  tabs,
  variant = 'primary',
  onTabChange,
  initialActiveTabId,
  activeTabId,
  className,
  headerClassName,
  buttonClassName,
  navType = 'state',
  scrollActiveTabIntoView = false,
}: TabsProps) => {
  const spacing = useContext(TabsSpacingContext);
  const depth = useContext(TabsDepthContext);
  const reportActiveTab = useReportActiveTab();
  const { activeTab, setActiveTab } = useTabs({
    tabs,
    navType,
    initialActiveTabId,
    activeTabId,
  });

  useEffect(() => {
    reportActiveTab?.({ depth, tabId: activeTab.id });
  }, [reportActiveTab, depth, activeTab.id]);

  useEffect(() => () => reportActiveTab?.({ depth }), [reportActiveTab, depth]);

  const activeTabButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (scrollActiveTabIntoView && activeTab.id) {
      activeTabButtonRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [scrollActiveTabIntoView, activeTab.id]);

  const handleChange = (index: number, e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();

    const id = tabs[index].id;
    setActiveTab({ id });

    // Only call onTabChange callback if tab clicked isn't currently active
    if (id !== activeTab.id && onTabChange) {
      onTabChange(index);
    }
  };

  return (
    <div className={cn(spacing === 'compact' ? 'space-y-3' : 'space-y-6', className)}>
      {variant === 'primary' ? (
        <ButtonGroup
          buttonLabels={tabs.map(({ title }) => title)}
          className={headerClassName}
          buttonClassName={buttonClassName}
          activeButtonIndex={tabs.findIndex(tab => activeTab.id === tab.id)}
          onButtonClick={handleChange}
          fullWidth
        />
      ) : (
        <div className="relative">
          <div
            className={cn(
              'flex text-sm gap-x-4 sm:gap-x-6',
              variant === 'tertiary' && 'text-md sm:text-lg',
              headerClassName,
            )}
          >
            {tabs.map((tab, index) => (
              <button
                onClick={e => handleChange(index, e)}
                type="button"
                key={tab.id}
                ref={activeTab.id === tab.id ? activeTabButtonRef : undefined}
                className={cn(
                  'hover:text-primary cursor-pointer',
                  variant === 'secondary' && 'grow',
                  activeTab.id === tab.id ? 'text-primary' : 'text-secondary',
                  buttonClassName,
                )}
              >
                <div
                  className={cn(
                    'mb-2 flex  font-semibold whitespace-nowrap transition-colors text-inherit',
                    variant === 'secondary' && 'justify-center',
                  )}
                >
                  <div>{tab.title}</div>
                </div>

                <div
                  className={cn(
                    'w-full h-[3px] rounded-t-[2px]',
                    activeTab.id === tab.id ? 'bg-brand' : 'bg-transparent',
                  )}
                />
              </button>
            ))}
          </div>

          <Delimiter className="-mt-px -z-1" />
        </div>
      )}

      <TabsDepthContext.Provider value={depth + 1}>
        <div>{activeTab.content}</div>
      </TabsDepthContext.Provider>
    </div>
  );
};
