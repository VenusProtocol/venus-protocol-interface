import { cn } from '@venusprotocol/ui';
import { matchPath, useLocation } from 'react-router';

import { AccordionAnimatedContent, Dropdown, Icon } from 'components';
import { Link } from 'containers/Link';
import { useState } from 'react';
import { Tag } from '../Tag';
import type { MenuItem as MenuItemType, SubMenu } from '../types';
import { SubMenuContent } from './SubMenuContent';
import type { SubMenuItemProps } from './SubMenuContent/SubMenuItem';

export interface MenuItemProps {
  item: MenuItemType | SubMenu;
  onClick: () => void;
}

export const MenuItem: React.FC<MenuItemProps> = ({ item, onClick }) => {
  const { pathname } = useLocation();

  let isActive = false;

  if ('to' in item && item.to) {
    isActive = !!matchPath(item.to, pathname);
  } else if ('items' in item) {
    isActive = item.items.some(i => i.to && matchPath(i.to, pathname));
  }

  const [isSubMenuOpen, setIsSubMenuOpen] = useState(
    'items' in item ? isActive || !!item.defaultOpenOnMobile : false,
  );

  const sharedContainerClassName = cn(
    'block w-full text-left py-3 font-semibold text-secondary transition-colors hover:no-underline hover:text-secondary-hover active:text-primary lg:font-normal lg:text-sm lg:leading-5 lg:px-3 min-[1340px]:px-4 lg:py-4 lg:rounded-lg lg:hover:text-primary lg:whitespace-nowrap group-has-[[data-rewards-button]]/navbar:lg:px-2 group-has-[[data-rewards-button]]/navbar:xl:px-3 group-has-[[data-rewards-button]]/navbar:min-[1340px]:px-4',
    isActive && 'lg:font-semibold lg:text-primary',
  );

  // Toggle menu's open state
  const onAccordionTriggerClick = () => setIsSubMenuOpen(value => !value);

  return 'items' in item ? (
    <div>
      {/* Mobile/tablet submenu */}
      <div className="lg:hidden">
        <button
          className={cn(
            sharedContainerClassName,
            'flex items-center justify-between cursor-pointer lg:gap-x-2',
          )}
          type="button"
          data-nav-item
          aria-expanded={isSubMenuOpen}
          onClick={onAccordionTriggerClick}
        >
          <div className="flex items-center gap-x-2">
            <span className="whitespace-nowrap">{item.label}</span>

            {!!item.tagLabel && (
              <Tag className="lg:max-xl:absolute lg:max-xl:-top-2 lg:max-xl:-right-3 lg:max-xl:z-1">
                {item.tagLabel}
              </Tag>
            )}
          </div>

          <Icon
            name="chevronDown"
            className={cn('size-3 shrink-0', isSubMenuOpen && 'rotate-180')}
          />
        </button>

        <AccordionAnimatedContent isOpen={isSubMenuOpen} className="pb-3 lg:hidden">
          <SubMenuContent
            {...item}
            items={item.items.map(i => ({
              ...i,
              onClick: () => {
                i.onClick?.();
                onClick();
              },
            }))}
          />
        </AccordionAnimatedContent>
      </div>

      {/* XL and up dropdown */}
      <Dropdown
        className="hidden lg:block"
        menuClassName={cn('mt-2.5', item.variant !== 'secondary' && 'p-2')}
        triggerOnHover
        optionsDom={({ setIsDropdownOpen }) => {
          const items: SubMenuItemProps[] = item.items.map(i => ({
            ...i,
            onClick: () => {
              i.onClick?.();

              // Close dropdown
              setIsDropdownOpen(false);

              onClick();
            },
          }));

          return <SubMenuContent {...item} items={items} />;
        }}
      >
        {({ isDropdownOpen }) => (
          <button
            className={cn(
              sharedContainerClassName,
              'relative flex items-center justify-between cursor-pointer lg:gap-x-2',
              isDropdownOpen && 'lg:text-primary',
            )}
            type="button"
            data-nav-item
            aria-expanded={isDropdownOpen}
          >
            <span
              data-label={item.label}
              className="inline-flex flex-col after:invisible after:h-0 after:overflow-hidden after:font-semibold after:content-[attr(data-label)]"
            >
              {item.label}
            </span>

            {!!item.tagLabel && (
              <Tag className="lg:max-xl:absolute lg:max-xl:-top-2 lg:max-xl:-right-3 lg:max-xl:z-1">
                {item.tagLabel}
              </Tag>
            )}

            <Icon name="chevronDown" className={cn('size-3', isDropdownOpen && 'rotate-180')} />
          </button>
        )}
      </Dropdown>
    </div>
  ) : (
    <Link
      to={item.to}
      href={item.href}
      onClick={() => {
        item.onClick?.();
        onClick();
      }}
      data-nav-item
      className={cn(sharedContainerClassName, 'group/menu-link flex items-center gap-x-2')}
    >
      <span
        data-label={item.label}
        className="inline-flex flex-col after:invisible after:h-0 after:overflow-hidden after:font-semibold after:content-[attr(data-label)]"
      >
        {item.label}
      </span>

      {!!item.href && (
        <Icon
          name="externalLink"
          className="size-3 shrink-0 text-inherit motion-safe:transition-transform motion-safe:duration-[220ms] motion-safe:ease-out motion-safe:group-hover/menu-link:translate-x-0.5 motion-safe:group-hover/menu-link:-translate-y-0.5 motion-safe:group-focus-visible/menu-link:translate-x-0.5 motion-safe:group-focus-visible/menu-link:-translate-y-0.5"
        />
      )}

      {item.tagLabel && (
        <Tag className="inline-block lg:hidden xl:inline-block">{item.tagLabel}</Tag>
      )}
    </Link>
  );
};
