import React from 'react';
import { ScreenId } from '../types';
import { Icon } from './Icon';

interface AppShellNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_TABS: Array<{ id: Exclude<ScreenId, 'address-picker'>; label: string; icon: string }> = [
  { id: 'home', label: 'Trang chủ', icon: 'home' },
  { id: 'store-map', label: 'Cửa hàng', icon: 'storefront' },
  { id: 'order-tracking', label: 'Đơn hàng', icon: 'local_shipping' },
  { id: 'support-chat', label: 'Hỗ trợ', icon: 'support_agent' },
];

export const AppShellNav: React.FC<AppShellNavProps> = ({
  activeScreen,
  onNavigate,
  cartCount,
  onOpenCart,
}) => {
  const currentTab = activeScreen === 'address-picker' ? 'home' : activeScreen;

  return (
    <>
      {/* Desktop Left Navigation Rail (lg+) so 1440px viewport has balanced spatial presence */}
      <aside
        aria-label="Điều hướng ứng dụng"
        className="hidden lg:flex lg:flex-col lg:justify-between lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-surface-container-lowest border-r border-light-outline-variant/40 px-4 py-6"
      >
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 px-2 text-left group cursor-pointer"
          >
            <span className="w-10 h-10 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 shadow-sm">
              <Icon name="soup_kitchen" filled className="text-[22px]" />
            </span>
            <span className="font-headline text-xl text-light-on-surface whitespace-nowrap">
              Bếp Nhà Mộc
            </span>
          </button>

          <nav aria-label="Menu chính" className="flex flex-col gap-1.5">
            {NAV_TABS.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container text-light-on-primary-container font-semibold'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <Icon name={tab.icon} filled={isActive} className="text-[20px] shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => onNavigate('address-picker')}
            className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-light-surface-container-low hover:bg-light-surface-container text-left transition-colors cursor-pointer"
          >
            <Icon name="location_on" filled className="text-[20px] text-light-primary shrink-0" />
            <span className="text-xs font-medium text-light-on-surface">
              Đổi địa chỉ giao hàng
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center justify-between px-4 py-3 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Icon name="shopping_bag" className="text-[20px]" />
              <span>Giỏ hàng</span>
            </span>
            <span className="font-mono text-xs bg-light-on-primary/20 px-2 py-0.5 rounded-full tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation (4 Tabs) — hidden on address-picker to match Stitch sticky confirm bar */}
      {activeScreen !== 'address-picker' && (
        <nav
          aria-label="Điều hướng chính"
          className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant/40 px-2 py-2 grid grid-cols-4 gap-1"
        >
          {NAV_TABS.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] transition-colors cursor-pointer ${
                  isActive
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center px-3.5 py-1 rounded-full transition-colors ${
                    isActive
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : ''
                  }`}
                >
                  <Icon name={tab.icon} filled={isActive} className="text-[20px]" />
                </span>
                <span className="font-body text-[12px] leading-[16px] font-medium whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
};
