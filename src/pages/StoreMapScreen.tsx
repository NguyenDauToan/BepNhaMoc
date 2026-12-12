import React, { useMemo, useState } from 'react';
import { DISHES, formatVND, STORES } from '../data/bepNhaMocData';
import { Dish, ScreenId, StoreBranch } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface StoreMapScreenProps {
  selectedStore: StoreBranch;
  onSelectStore: (store: StoreBranch) => void;
  onNavigate: (screen: ScreenId) => void;
  onQuickAdd: (dish: Dish) => void;
}

export const StoreMapScreen: React.FC<StoreMapScreenProps> = ({
  selectedStore,
  onSelectStore,
  onNavigate,
  onQuickAdd,
}) => {
  const [previewStoreId, setPreviewStoreId] = useState<StoreBranch['id']>(selectedStore.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortNearest, setSortNearest] = useState(true);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlySeating, setOnlySeating] = useState(false);
  const [showDirections, setShowDirections] = useState(false);
  const [gpsFocused, setGpsFocused] = useState(false);

  const visibleStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = STORES.filter((s) => {
      if (onlyOpen && !s.isOpen) return false;
      if (onlySeating && !s.hasSeating) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.address.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sortNearest) {
      list = [...list].sort((a, b) => a.distanceMeters - b.distanceMeters);
    }
    return list;
  }, [searchQuery, sortNearest, onlyOpen, onlySeating]);

  const activePreviewStore =
    STORES.find((s) => s.id === previewStoreId) ?? STORES[0];

  const availableDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISHES.filter(
      (d) =>
        d.availableAt.includes(activePreviewStore.id) &&
        (!q ||
          d.name.toLowerCase().includes(q) ||
          activePreviewStore.name.toLowerCase().includes(q)),
    );
  }, [activePreviewStore, searchQuery]);

  const userPos = { x: 168, y: 218 };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 lg:px-8 lg:py-6 pb-24 lg:pb-8 max-w-6xl w-full mx-auto">
      {/* Top / Left: Interactive Google Maps Split */}
      <section
        aria-label="Bản đồ Google Maps các chi nhánh"
        className="relative w-full min-h-[340px] lg:min-h-[600px] lg:col-span-6 lg:rounded-3xl bg-light-surface-variant overflow-hidden lg:shadow-sm"
      >
        <svg
          viewBox="0 0 390 340"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover absolute inset-0"
          aria-hidden="true"
        >
          <rect width="390" height="340" fill="#EAE6DA" />
          {/* Park blocks */}
          <rect x="20" y="95" width="76" height="58" rx="8" fill="#D5E5C5" />
          <rect x="276" y="210" width="84" height="65" rx="8" fill="#D5E5C5" />
          {/* Canal / Water */}
          <path
            d="M-10 300 Q 110 270, 210 292 T 410 278"
            stroke="#BDD6E6"
            strokeWidth="18"
            fill="none"
          />
          {/* Secondary streets */}
          <path
            d="M0 78 L390 78 M0 164 L390 164 M0 245 L390 245"
            stroke="#FFFFFF"
            strokeWidth="6"
          />
          <path
            d="M108 0 L108 340 M220 0 L220 340 M325 0 L325 340"
            stroke="#FFFFFF"
            strokeWidth="6"
          />
          {/* Major avenues */}
          <path d="M-10 120 L400 205" stroke="#FFF8E1" strokeWidth="11" />
          <path d="M155 -10 L175 350" stroke="#FFF8E1" strokeWidth="10" />

          {/* Optional Walking/Riding Directions Route */}
          {showDirections && (
            <path
              d={`M ${userPos.x} ${userPos.y} L ${userPos.x} 164 L ${activePreviewStore.mapSvgPos.x} ${activePreviewStore.mapSvgPos.y}`}
              stroke="#496811"
              strokeWidth="4.5"
              strokeDasharray="8 6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}

          {/* Street labels */}
          <text x="18" y="114" fill="#6F6B5E" fontSize="9" fontFamily="Fredoka, sans-serif">
            Công viên Tao Đàn
          </text>
          <text x="182" y="158" fill="#5C584C" fontSize="9" fontFamily="Fredoka, sans-serif">
            Đ. Võ Văn Tần
          </text>
          <text x="114" y="240" fill="#5C584C" fontSize="9" fontFamily="Fredoka, sans-serif">
            Đ. Nguyễn Đình Chiểu
          </text>
        </svg>

        {/* Floating Search & Filter Controls */}
        <div className="relative z-10 p-4 flex flex-col gap-2.5">
          <div className="relative flex items-center">
            <Icon
              name="search"
              className="text-[18px] text-light-primary absolute left-3.5 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm chi nhánh hoặc món gần bạn..."
              className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant shadow-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSortNearest((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full shadow-sm px-3.5 py-1.5 font-body text-[12px] font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                sortNearest
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              <Icon name="near_me" className="text-[14px]" />
              <span>Gần tôi nhất</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyOpen((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full shadow-sm px-3.5 py-1.5 font-body text-[12px] font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                onlyOpen
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              <span>Đang mở cửa</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlySeating((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full shadow-sm px-3.5 py-1.5 font-body text-[12px] font-medium shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                onlySeating
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              <span>Có chỗ ngồi</span>
            </button>
          </div>
        </div>

        {/* User Current Location Marker */}
        <div
          className="absolute left-[41%] top-[61%] z-10 flex items-center justify-center pointer-events-none"
          title="Vị trí của bạn"
        >
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 ${
              gpsFocused ? 'bg-light-primary/35 scale-125' : 'bg-light-primary/20'
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-light-primary border-2 border-light-on-primary shadow" />
          </span>
        </div>

        {/* Store Pins on Map */}
        {visibleStores.map((store) => {
          const isActive = store.id === activePreviewStore.id;
          return (
            <button
              key={store.id}
              type="button"
              onClick={() => setPreviewStoreId(store.id)}
              style={{ left: `${store.pinCoords.xPct}%`, top: `${store.pinCoords.yPct}%` }}
              className={`absolute z-10 flex flex-col items-center transition-transform duration-150 cursor-pointer -translate-x-1/2 -translate-y-1/2 ${
                isActive ? 'scale-110 z-20' : 'hover:scale-105'
              }`}
            >
              <span
                className={`rounded-full px-2.5 py-1 font-body text-[12px] font-medium shadow-md flex items-center gap-1 whitespace-nowrap ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                }`}
              >
                <Icon
                  name="restaurant"
                  filled
                  className={`text-[14px] ${
                    isActive ? 'text-light-on-primary' : 'text-light-primary'
                  }`}
                />
                {store.distanceLabel}
              </span>
              <span
                className={`w-2.5 h-2.5 rotate-45 -mt-1 ${
                  isActive
                    ? 'bg-light-primary'
                    : 'bg-light-surface-container-lowest border-r border-b border-light-outline-variant'
                }`}
              />
            </button>
          );
        })}

        {/* Google Maps Badge + GPS Locate Button */}
        <div className="absolute bottom-4 left-4 z-10 rounded-lg bg-light-surface-container-lowest/90 px-2.5 py-1 shadow-sm">
          <span className="font-body text-[12px] font-medium text-light-on-surface-variant">
            Google Maps
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setGpsFocused(true);
            setTimeout(() => setGpsFocused(false), 900);
          }}
          aria-label="Định vị vị trí hiện tại"
          className="absolute bottom-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface shadow-md active:scale-95 cursor-pointer"
        >
          <Icon name="my_location" className="text-[18px] text-light-primary" />
        </button>
      </section>

      {/* Bottom / Right: Selected Store Details & Available Dishes */}
      <main className="flex flex-col gap-4 px-4 lg:px-0 pt-4 lg:pt-0 -mt-3 lg:mt-0 rounded-t-3xl lg:rounded-none bg-light-surface relative z-10 lg:col-span-6">
        <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto lg:hidden" />

        {/* Selected Store Card */}
        <article className="w-full rounded-2xl bg-light-surface-container-lowest p-4 shadow-sm flex flex-col gap-3">
          <div className="flex gap-3 items-center">
            <SafeImage
              src={activePreviewStore.image}
              alt={activePreviewStore.name}
              fallbackType="store"
              className="w-20 h-20 rounded-xl object-cover shrink-0"
            />
            <div className="flex flex-col gap-1 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-light-primary-container text-light-on-primary-container px-2.5 py-0.5 font-body text-[12px] font-medium whitespace-nowrap">
                  Đang mở cửa
                </span>
                <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums whitespace-nowrap">
                  {activePreviewStore.distanceLabel} • {activePreviewStore.etaLabel}
                </span>
              </div>
              <h1 className="font-body text-[18px] leading-[24px] font-semibold text-light-on-surface">
                {activePreviewStore.name}
              </h1>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                {activePreviewStore.address}
              </p>
            </div>
          </div>

          {showDirections && (
            <div className="rounded-xl bg-light-surface-container-low px-3.5 py-2.5 text-xs text-light-on-surface flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Icon name="two_wheeler" className="text-base text-light-primary" />
                <span>
                  Lộ trình qua Đ. Nguyễn Đình Chiểu → Đ. Võ Văn Tần ({activePreviewStore.distanceLabel})
                </span>
              </span>
              <span className="font-mono font-semibold text-light-primary">~4 phút xe máy</span>
            </div>
          )}

          <footer className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowDirections((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container px-4 py-2.5 font-body text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Icon name="directions" className="text-[16px]" />
              <span>{showDirections ? 'Ẩn đường đi' : 'Chỉ đường'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectStore(activePreviewStore);
                onNavigate('home');
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-4 py-2.5 font-body text-[12px] font-semibold hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Icon name="check_circle" className="text-[16px]" />
              <span>Chọn bếp này</span>
            </button>
          </footer>
        </article>

        {/* Quick Branch Switcher Chips for all visible branches */}
        {visibleStores.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {visibleStores.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setPreviewStoreId(st.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                  st.id === activePreviewStore.id
                    ? 'bg-light-primary-container text-light-on-primary-container font-semibold'
                    : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                {st.shortName} ({st.distanceLabel})
              </button>
            ))}
          </div>
        )}

        {/* Dishes Available at Selected Branch */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-headline text-[20px] leading-[28px] text-light-on-surface">
              Món sẵn sàng giao tại bếp
            </h2>
            <span className="font-body text-[12px] font-medium text-light-on-surface-variant tabular-nums">
              Còn {activePreviewStore.readyCount} món
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {availableDishes.map((dish) => (
              <article
                key={dish.id}
                className="rounded-2xl bg-light-surface-container-lowest p-3 shadow-sm flex items-center gap-3"
              >
                <SafeImage
                  src={dish.image}
                  alt={dish.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                  fallbackLabel={dish.name}
                />
                <div className="flex flex-col flex-1 min-w-0">
                  <h3 className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
                    {dish.name}
                  </h3>
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    {dish.branchStatusNote}
                  </span>
                  <span className="font-mono text-[12px] font-medium text-light-primary tabular-nums pt-0.5">
                    {formatVND(dish.price)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectStore(activePreviewStore);
                    onQuickAdd(dish);
                  }}
                  aria-label={`Thêm ${dish.name}`}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container shrink-0 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <Icon name="add" className="text-[18px]" />
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
