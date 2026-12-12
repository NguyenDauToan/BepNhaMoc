import React, { useState } from 'react';
import { DISHES, formatVND } from '../data/bepNhaMocData';
import { DeliveryAddress, Dish, DishCategory, ScreenId, StoreBranch } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface HomeScreenProps {
  deliveryAddress: DeliveryAddress;
  selectedStore: StoreBranch;
  cartCount: number;
  cartTotal: number;
  onNavigate: (screen: ScreenId) => void;
  onQuickAdd: (dish: Dish) => void;
  onSelectDish: (dish: Dish) => void;
  onOpenCart: () => void;
}

const CATEGORIES: Array<{ id: DishCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'com', label: 'Cơm tấm' },
  { id: 'bun', label: 'Bún & Bánh mì' },
  { id: 'drink', label: 'Đồ uống' },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  deliveryAddress,
  selectedStore,
  cartCount,
  cartTotal,
  onNavigate,
  onQuickAdd,
  onSelectDish,
  onOpenCart,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DishCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilter = (dish: Dish) => {
    const catMatch = selectedCategory === 'all' || dish.category === selectedCategory;
    const textMatch =
      !normalizedQuery ||
      dish.name.toLowerCase().includes(normalizedQuery) ||
      dish.shortDesc.toLowerCase().includes(normalizedQuery);
    return catMatch && textMatch;
  };

  const featuredDish = DISHES.find((d) => d.featured);
  const showFeatured = featuredDish && matchesFilter(featuredDish);
  const dailyMenuDishes = DISHES.filter((d) => !d.featured && matchesFilter(d));
  const noResults = !showFeatured && dailyMenuDishes.length === 0;

  return (
    <div className="flex flex-col pb-36 lg:pb-12">
      {/* Top Header: Delivery Address + Cart + Search */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-md px-4 lg:px-8 pt-4 pb-3 flex flex-col gap-3 border-b border-light-outline-variant/40">
        <div className="flex items-center justify-between gap-2 max-w-5xl w-full mx-auto">
          <button
            type="button"
            onClick={() => onNavigate('address-picker')}
            className="flex items-center gap-2 min-w-0 flex-1 max-w-md rounded-full bg-light-surface-container-low px-3 py-2 transition-colors duration-120 hover:bg-light-surface-container text-left cursor-pointer"
          >
            <Icon name="location_on" filled className="text-[18px] text-light-primary shrink-0" />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-body text-[12px] leading-none text-light-on-surface-variant font-medium">
                Giao đến (Google Maps)
              </span>
              <span className="font-body text-[14px] leading-[20px] font-semibold text-light-on-surface truncate">
                {deliveryAddress.shortAddress}
              </span>
            </div>
            <Icon
              name="expand_more"
              className="text-[16px] text-light-on-surface-variant shrink-0"
            />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Giỏ hàng hiện có ${cartCount} món`}
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface shadow-sm shrink-0 transition-transform duration-120 active:scale-95 hover:bg-light-surface-container-low cursor-pointer"
          >
            <Icon name="shopping_bag" className="text-[20px]" />
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-light-primary text-light-on-primary font-mono text-[12px] font-medium flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>

        <label className="flex flex-col w-full max-w-5xl mx-auto">
          <span className="sr-only">Tìm món ăn tại Bếp Nhà Mộc</span>
          <div className="relative flex items-center">
            <Icon
              name="search"
              className="text-[18px] text-light-primary absolute left-3.5 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm cơm tấm, bún thịt nướng, trà tắc..."
              className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-10 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant shadow-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa tìm kiếm"
                className="absolute right-3 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            )}
          </div>
        </label>
      </header>

      <main className="flex flex-col gap-5 px-4 lg:px-8 pt-4 max-w-5xl w-full mx-auto">
        {/* Nearest Kitchen Banner (Google Maps synced) */}
        <section className="rounded-2xl bg-light-primary-container/60 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Icon name="storefront" className="text-[20px]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-body text-[14px] font-semibold text-light-on-primary-container truncate">
                {selectedStore.shortName} gần bạn
              </span>
              <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                Cách {selectedStore.distanceLabel} • Giao dự kiến {selectedStore.etaRangeLabel}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('store-map')}
            className="rounded-full bg-light-surface-container-lowest text-light-primary px-3.5 py-2 font-body text-[12px] font-semibold shrink-0 shadow-sm hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            Đổi bếp
          </button>
        </section>

        {/* Category Chips */}
        <section
          aria-label="Danh mục món ăn"
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-body text-[12px] font-medium shrink-0 transition-colors duration-120 cursor-pointer whitespace-nowrap min-h-[40px] ${
                  active
                    ? 'bg-light-primary-container text-light-on-primary-container font-semibold'
                    : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </section>

        {noResults ? (
          <section className="rounded-2xl bg-light-surface-container-lowest p-8 text-center shadow-sm flex flex-col items-center gap-3">
            <Icon name="search_off" className="text-4xl text-light-outline" />
            <h2 className="font-title text-base font-semibold text-light-on-surface">
              Không tìm thấy món phù hợp
            </h2>
            <p className="text-sm text-light-on-surface-variant">
              Thử tìm từ khóa khác hoặc xem lại toàn bộ thực đơn của Bếp Nhà Mộc.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Xem tất cả món
            </button>
          </section>
        ) : (
          <>
            {/* Hero Featured Dish */}
            {showFeatured && featuredDish && (
              <section className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between">
                  <h1 className="font-headline text-[24px] lg:text-[28px] leading-[32px] text-light-on-surface">
                    Món ngon bán chạy
                  </h1>
                  <span className="font-body text-[12px] font-medium text-light-primary">
                    Nấu mới mỗi giờ
                  </span>
                </div>

                <article
                  onClick={() => onSelectDish(featuredDish)}
                  className="w-full rounded-2xl bg-light-surface-container-lowest shadow-sm overflow-hidden flex flex-col md:flex-row cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="relative w-full h-44 md:w-1/2 md:h-auto md:min-h-[220px] shrink-0">
                    <SafeImage
                      src={featuredDish.image}
                      alt={featuredDish.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={featuredDish.name}
                    />
                    {featuredDish.badge && (
                      <span className="absolute top-3 left-3 rounded-full bg-light-tertiary text-light-on-tertiary px-3 py-1 font-body text-[12px] font-medium shadow-sm">
                        {featuredDish.badge}
                      </span>
                    )}
                  </div>
                  <div className="p-4 lg:p-6 flex flex-col justify-between flex-1 gap-3">
                    <header className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1">
                        <h2 className="font-body text-[18px] lg:text-[20px] leading-[24px] font-semibold text-light-on-surface">
                          {featuredDish.name}
                        </h2>
                        <p className="font-body text-[12px] lg:text-[14px] text-light-on-surface-variant">
                          {featuredDish.shortDesc}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-light-surface-container-low px-2.5 py-0.5 font-body text-[12px] font-medium text-light-on-surface shrink-0 tabular-nums">
                        <Icon name="star" filled className="text-[14px] text-warning" />
                        {featuredDish.rating}
                      </span>
                    </header>
                    <footer className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[16px] lg:text-[18px] text-light-primary font-semibold tabular-nums">
                        {formatVND(featuredDish.price)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAdd(featuredDish);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-light-primary text-light-on-primary px-4 py-2.5 font-body text-[12px] font-semibold transition-transform duration-120 active:scale-95 hover:opacity-95 cursor-pointer"
                      >
                        <Icon name="add" className="text-[16px]" />
                        <span>Thêm món</span>
                      </button>
                    </footer>
                  </div>
                </article>
              </section>
            )}

            {/* Daily Menu List */}
            {dailyMenuDishes.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="font-headline text-[20px] leading-[28px] text-light-on-surface">
                  Thực đơn hôm nay
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {dailyMenuDishes.map((dish) => (
                    <article
                      key={dish.id}
                      onClick={() => onSelectDish(dish)}
                      className="rounded-2xl bg-light-surface-container-lowest p-3 shadow-sm flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <SafeImage
                        src={dish.image}
                        alt={dish.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0"
                        fallbackLabel={dish.name}
                      />
                      <div className="flex flex-col justify-between flex-1 min-w-0 gap-1">
                        <div>
                          <h3 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
                            {dish.name}
                          </h3>
                          <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant line-clamp-2">
                            {dish.shortDesc}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums">
                            {formatVND(dish.price)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onQuickAdd(dish);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-1.5 font-body text-[12px] font-semibold active:scale-95 hover:opacity-90 transition-all cursor-pointer"
                          >
                            <Icon name="add" className="text-[14px]" />
                            <span>Thêm</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Floating Cart Bar above Bottom Nav (mobile/tablet) */}
      {cartCount > 0 && (
        <div className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 z-20 pointer-events-none">
          <button
            type="button"
            onClick={onOpenCart}
            className="pointer-events-auto w-full rounded-full bg-light-primary text-light-on-primary px-5 py-3 shadow-lg flex items-center justify-between gap-3 transition-transform duration-120 hover:opacity-95 active:scale-[0.99] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Icon name="shopping_cart" className="text-[18px]" />
              <span className="font-body text-[14px] font-semibold tabular-nums">
                {cartCount} món • {formatVND(cartTotal)}
              </span>
            </div>
            <span className="font-body text-[14px] font-semibold flex items-center gap-1 whitespace-nowrap">
              Đặt giao ngay
              <Icon name="arrow_forward" className="text-[16px]" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
