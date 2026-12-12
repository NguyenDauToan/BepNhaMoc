import React, { useMemo, useRef, useState } from 'react';
import { SAVED_ADDRESSES, SUGGESTED_MAP_SPOTS } from '../data/bepNhaMocData';
import { DeliveryAddress, ScreenId } from '../types';
import { Icon } from '../components/Icon';

interface AddressPickerScreenProps {
  currentAddress: DeliveryAddress;
  onConfirmAddress: (address: DeliveryAddress) => void;
  onNavigate: (screen: ScreenId) => void;
}

const MAP_STREETS = [
  { title: '128 Nguyễn Đình Chiểu', sub: 'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 850 m' },
  { title: '214 Võ Văn Tần', sub: 'Phường 5, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 120 m' },
  { title: '72 Pasteur', sub: 'Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh • Cách Bếp Hai Bà Trưng 920 m' },
  { title: '198 Hai Bà Trưng', sub: 'Phường Đa Kao, Quận 1, TP. Hồ Chí Minh • Cách Bếp Hai Bà Trưng 340 m' },
  { title: '86 Trương Định', sub: 'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 520 m' },
];

export const AddressPickerScreen: React.FC<AddressPickerScreenProps> = ({
  currentAddress,
  onConfirmAddress,
  onNavigate,
}) => {
  const [draftAddress, setDraftAddress] = useState<DeliveryAddress>(currentAddress);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const mapRef = useRef<HTMLDivElement | null>(null);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SUGGESTED_MAP_SPOTS.filter(
      (spot) =>
        spot.label.toLowerCase().includes(q) ||
        spot.shortAddress.toLowerCase().includes(q) ||
        spot.fullAddress.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const xPct = Math.min(88, Math.max(12, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const yPct = Math.min(82, Math.max(24, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

    const lat = (10.772 + (100 - yPct) * 0.00018).toFixed(4);
    const lng = (106.682 + xPct * 0.00016).toFixed(4);
    const idx = Math.abs(xPct + yPct) % MAP_STREETS.length;
    const picked = MAP_STREETS[idx];

    setDraftAddress((prev) => ({
      ...prev,
      id: `custom-${xPct}-${yPct}`,
      label: picked.title,
      shortAddress: `${picked.title}, Q.3`,
      fullAddress: picked.sub,
      coords: `${lat}° N, ${lng}° E`,
      mapPercent: { x: xPct, y: yPct },
    }));
  };

  const handlePickSpot = (spot: DeliveryAddress) => {
    setDraftAddress({
      ...spot,
      driverNote: draftAddress.driverNote || spot.driverNote,
    });
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const handleUseGps = () => {
    const defaultOffice = SAVED_ADDRESSES[0];
    setDraftAddress({
      ...defaultOffice,
      label: '128 Nguyễn Đình Chiểu',
      fullAddress: 'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 850 m',
      driverNote: draftAddress.driverNote,
    });
  };

  return (
    <div className="flex flex-col min-h-screen pb-24 lg:pb-8">
      {/* Contextual Task Flow Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-md px-4 lg:px-8 py-3 flex items-center gap-3 border-b border-light-outline-variant/40">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Quay lại trang chủ"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
        >
          <Icon name="arrow_back" className="text-[20px]" />
        </button>
        <h1 className="font-headline text-[20px] leading-[28px] text-light-on-surface">
          Chọn địa chỉ giao hàng
        </h1>
      </header>

      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 lg:px-8 lg:py-6 max-w-6xl w-full mx-auto flex-1">
        {/* Interactive Google Maps Pin Picker */}
        <section
          ref={mapRef}
          onClick={handleMapClick}
          aria-label="Chọn điểm ghim trên Google Maps"
          className="relative w-full min-h-[290px] lg:min-h-[560px] lg:col-span-7 lg:rounded-3xl bg-light-surface-variant overflow-hidden cursor-crosshair lg:shadow-sm"
        >
          <svg
            viewBox="0 0 390 290"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full object-cover absolute inset-0"
            aria-hidden="true"
          >
            <rect width="390" height="290" fill="#EAE6DA" />
            <rect x="35" y="45" width="85" height="65" rx="8" fill="#D5E5C5" />
            <rect x="260" y="165" width="95" height="75" rx="8" fill="#D5E5C5" />
            <path
              d="M0 90 L390 90 M0 175 L390 175 M0 245 L390 245"
              stroke="#FFFFFF"
              strokeWidth="7"
            />
            <path d="M125 0 L125 290 M245 0 L245 290" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M-10 140 L400 195" stroke="#FFF8E1" strokeWidth="11" />
            <text x="140" y="168" fill="#5C584C" fontSize="9" fontFamily="Fredoka, sans-serif">
              Đ. Nguyễn Đình Chiểu
            </text>
            <text x="252" y="130" fill="#5C584C" fontSize="9" fontFamily="Fredoka, sans-serif">
              Đ. Pasteur
            </text>
          </svg>

          {/* Floating Address Search Input */}
          <div
            className="relative z-20 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex items-center">
              <Icon
                name="search"
                className="text-[18px] text-light-primary absolute left-3.5 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Nhập tên đường, tòa nhà, hẻm..."
                className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant shadow-md focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="mt-2 rounded-2xl bg-light-surface-container-lowest shadow-lg border border-light-outline-variant/60 overflow-hidden">
                {suggestions.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handlePickSpot(spot)}
                    className="w-full px-4 py-2.5 flex items-center gap-2.5 text-left hover:bg-light-surface-container-low transition-colors border-b border-light-outline-variant/30 last:border-b-0 cursor-pointer"
                  >
                    <Icon name={spot.icon} className="text-lg text-light-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-light-on-surface truncate">
                        {spot.label}
                      </p>
                      <p className="text-xs text-light-on-surface-variant truncate">
                        {spot.shortAddress}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Pin Marker */}
          <div
            style={{
              left: `${draftAddress.mapPercent.x}%`,
              top: `${draftAddress.mapPercent.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-full z-10 flex flex-col items-center pointer-events-none transition-all duration-200"
          >
            <span className="rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-3 py-1 font-body text-[12px] font-medium shadow-md mb-1 whitespace-nowrap">
              Ghim vị trí giao
            </span>
            <Icon
              name="location_on"
              filled
              className="text-[36px] text-light-primary drop-shadow"
            />
            <span className="w-3 h-1.5 rounded-full bg-light-on-surface/30 -mt-1" />
          </div>

          <div className="absolute bottom-4 left-4 z-10 rounded-lg bg-light-surface-container-lowest/90 px-2.5 py-1 shadow-sm pointer-events-none">
            <span className="font-body text-[12px] font-medium text-light-on-surface-variant">
              Google Maps • Chạm để đổi ghim
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleUseGps();
            }}
            aria-label="Lấy vị trí GPS hiện tại"
            className="absolute bottom-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface shadow-md active:scale-95 cursor-pointer"
          >
            <Icon name="my_location" className="text-[18px] text-light-primary" />
          </button>
        </section>

        {/* Bottom Sheet Details / Desktop Right Column */}
        <main className="flex flex-col gap-4 px-4 lg:px-0 pt-4 lg:pt-0 -mt-3 lg:mt-0 rounded-t-3xl lg:rounded-none bg-light-surface relative z-10 lg:col-span-5">
          <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto lg:hidden" />

          {/* Selected Coordinates & Address Card */}
          <section className="rounded-2xl bg-light-surface-container-lowest p-4 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-[12px] font-medium text-light-primary">
                Vị trí đã ghim
              </span>
              <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                {draftAddress.coords}
              </span>
            </div>
            <h2 className="font-body text-[18px] leading-[24px] font-semibold text-light-on-surface">
              {draftAddress.label}
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              {draftAddress.fullAddress}
            </p>
          </section>

          {/* Delivery Note Field */}
          <label className="flex flex-col gap-1.5 w-full">
            <span className="font-body text-[12px] font-medium text-light-on-surface">
              Ghi chú cho tài xế
            </span>
            <input
              type="text"
              value={draftAddress.driverNote}
              onChange={(e) =>
                setDraftAddress((prev) => ({ ...prev, driverNote: e.target.value }))
              }
              placeholder="Số tầng, mã cổng hoặc lời nhắn..."
              className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            />
          </label>

          {/* Saved Addresses */}
          <section className="flex flex-col gap-2">
            <h2 className="font-body text-[16px] font-semibold text-light-on-surface">
              Địa chỉ đã lưu
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {SAVED_ADDRESSES.map((saved) => {
                const isSelected = draftAddress.id === saved.id;
                return (
                  <button
                    key={saved.id}
                    type="button"
                    onClick={() => handlePickSpot(saved)}
                    className={`w-full rounded-2xl p-3.5 flex items-center gap-3 text-left transition-colors duration-120 cursor-pointer ${
                      isSelected
                        ? 'bg-light-surface-container border border-light-primary/40'
                        : 'bg-light-surface-container-low hover:bg-light-surface-container'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        saved.icon === 'work'
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      <Icon name={saved.icon} className="text-[18px]" />
                    </span>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-body text-[16px] font-semibold text-light-on-surface">
                        {saved.label}
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant truncate">
                        {saved.shortAddress}
                      </span>
                    </div>
                    {isSelected && (
                      <Icon
                        name="check_circle"
                        filled
                        className="text-xl text-light-primary shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Desktop Confirm CTA */}
          <div className="hidden lg:block pt-2">
            <button
              type="button"
              onClick={() => {
                onConfirmAddress(draftAddress);
                onNavigate('home');
              }}
              className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 font-body text-[14px] font-semibold shadow-md transition-opacity duration-120 hover:opacity-90 cursor-pointer"
            >
              Xác nhận vị trí này
            </button>
          </div>
        </main>
      </div>

      {/* Mobile Sticky Confirm Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-light-surface px-4 py-3 border-t border-light-outline-variant/40 z-20">
        <button
          type="button"
          onClick={() => {
            onConfirmAddress(draftAddress);
            onNavigate('home');
          }}
          className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3.5 font-body text-[14px] font-semibold shadow-md transition-opacity duration-120 hover:opacity-90 cursor-pointer"
        >
          Xác nhận vị trí này
        </button>
      </div>
    </div>
  );
};
