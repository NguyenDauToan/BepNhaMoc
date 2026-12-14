import React from 'react';
import { ScreenId } from '../types';
import { Icon } from './Icon';

interface AppShellNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_TABS: Array<{
  id: Exclude<ScreenId, 'address-picker' | 'login'>;
  label: string;
  icon: string;
}> = [
  { id: 'home', label: 'Trang chủ', icon: 'home' },
  { id: 'store-map', label: 'Cửa hàng', icon: 'storefront' },
  { id: 'order-tracking', label: 'Đơn hàng', icon: 'local_shipping' },
  { id: 'support-chat', label: 'Hỗ trợ', icon: 'support_agent' },
  { id: 'profile', label: 'Tài khoản', icon: 'person' },
];

export const AppShellNav: React.FC<AppShellNavProps> = ({
  activeScreen,
  onNavigate,
}) => {
  if (activeScreen === 'address-picker' || activeScreen === 'login') {
    return null;
  }

  return (
    <nav
      aria-label="Điều hướng chính"
      className="shrink-0 w-full z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/40 px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-0.5"
    >
      {NAV_TABS.map((tab) => {
        const isActive = activeScreen === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[48px] transition-colors cursor-pointer active:scale-95 ${
              isActive
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className={`inline-flex items-center justify-center px-3 py-1 rounded-full transition-colors duration-150 ${
                isActive
                  ? 'bg-light-primary-container text-light-on-primary-container'
                  : ''
              }`}
            >
              <Icon name={tab.icon} filled={isActive} className="text-[20px]" />
            </span>
            <span className="font-body text-[11px] leading-[15px] font-medium whitespace-nowrap">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
