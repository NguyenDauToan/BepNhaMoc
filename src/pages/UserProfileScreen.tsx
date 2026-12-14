import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {

  formatVND,

  SAVED_ADDRESSES,
} from '../data/bepNhaMocData';
import {
  ActiveOrder,
  DeliveryAddress,
  PastOrder,
  ScreenId,
  UserProfile,
  Voucher,
} from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface UserProfileScreenProps {
  pastOrders: PastOrder[];
  profile: UserProfile;
  deliveryAddress: DeliveryAddress;
  activeOrder: ActiveOrder;
  deliveryNotifEnabled: boolean;
  appliedVoucher: Voucher | null;
  onUpdateProfile: (next: Partial<UserProfile>) => void;
  onSelectSavedAddress: (addr: DeliveryAddress) => void;
  onToggleDeliveryNotif: () => void;
  onApplyVoucher: (voucher: Voucher | null) => void;
  onReorderPastOrder: (order: PastOrder) => void;
  onNavigate: (screen: ScreenId) => void;
}

type ActiveSheet = null | 'edit' | 'history' | 'vouchers' | 'signout';

export const UserProfileScreen: React.FC<UserProfileScreenProps> = ({
  pastOrders,
  profile,
  deliveryAddress,
  activeOrder,
  deliveryNotifEnabled,
  appliedVoucher,
  onUpdateProfile,
  onSelectSavedAddress,
  onToggleDeliveryNotif,
  onApplyVoucher,
  onReorderPastOrder,
  onNavigate,
}) => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [editName, setEditName] = useState(profile.name);
  const [editPhone, setEditPhone] = useState(profile.phone);

  const openEditSheet = () => {
    setEditName(profile.name);
    setEditPhone(profile.phone);
    setActiveSheet('edit');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = editName.trim();
    const cleanPhone = editPhone.trim();
    if (!cleanName) return;
    onUpdateProfile({
      name: cleanName,
      phone: cleanPhone || profile.phone,
    });
    setActiveSheet(null);
  };

  const isOrderActive = activeOrder.stage < 3;

  return (
    <div className="relative h-full flex flex-col bg-light-surface">
      {/* Top Header */}
      <header className="shrink-0 z-20 bg-light-surface/95 backdrop-blur-md px-4 pt-4 pb-3 flex items-center justify-between border-b border-light-outline-variant/40">
        <h1 className="font-headline text-[24px] leading-[32px] text-light-on-surface">
          Tài khoản
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('support-chat')}
          aria-label="Nhắn tin CSKH"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary active:scale-95 transition-transform cursor-pointer"
        >
          <Icon name="support_agent" className="text-[20px]" />
        </button>
      </header>

      {/* Scrollable Mobile Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-5 px-4 pt-4 pb-8">
        {!profile.signedIn ? (
          <section className="rounded-2xl bg-light-surface-container-lowest p-6 shadow-sm flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
              <Icon name="person" filled className="text-3xl" />
            </div>
            <div>
              <h2 className="font-body text-[18px] font-semibold text-light-on-surface">
                Bạn đã đăng xuất
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant mt-1">
                Đăng nhập lại để dùng điểm Thành viên Thân Thiết, địa chỉ đã lưu và mã giảm giá.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="mt-1 rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-body text-[14px] font-semibold shadow-sm active:scale-95 transition-transform cursor-pointer"
            >
              Đăng nhập / Tạo tài khoản
            </button>
          </section>
        ) : (
          <>
            {/* User Identity & Loyalty Card */}
            <section className="rounded-2xl bg-light-surface-container-lowest p-4 shadow-sm flex items-center gap-3.5">
              <SafeImage
                src={profile.avatar}
                alt={`Ảnh đại diện ${profile.name}`}
                fallbackType="avatar"
                className="w-16 h-16 rounded-full object-cover shrink-0"
              />
              <div className="flex flex-col flex-1 min-w-0 gap-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-body text-[18px] leading-[24px] font-semibold text-light-on-surface truncate">
                    {profile.name}
                  </h2>
                  <button
                    type="button"
                    onClick={openEditSheet}
                    aria-label="Chỉnh sửa hồ sơ"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface-variant shrink-0 active:scale-95 transition-transform cursor-pointer"
                  >
                    <Icon name="edit" className="text-[16px]" />
                  </button>
                </div>
                <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                  {profile.phone}
                </span>
                <span className="self-start rounded-full bg-light-primary-container text-light-on-primary-container px-2.5 py-0.5 font-body text-[12px] font-medium tabular-nums">
                  {profile.tier} • {profile.points} điểm
                </span>
              </div>
            </section>

            {/* Saved Google Maps Addresses */}
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-[20px] leading-[28px] text-light-on-surface">
                  Địa chỉ Google Maps đã lưu
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('address-picker')}
                  className="font-body text-[12px] font-semibold text-light-primary active:opacity-70 cursor-pointer shrink-0"
                >
                  + Ghim mới
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {SAVED_ADDRESSES.map((saved, index) => {
                  const isDefault =
                    deliveryAddress.id === saved.id ||
                    (index === 0 &&
                      !SAVED_ADDRESSES.some((a) => a.id === deliveryAddress.id));
                  return (
                    <button
                      key={saved.id}
                      type="button"
                      onClick={() => {
                        onSelectSavedAddress(saved);
                        onNavigate('address-picker');
                      }}
                      className="w-full rounded-2xl bg-light-surface-container-lowest p-3.5 shadow-sm flex items-center gap-3 transition-colors duration-120 hover:bg-light-surface-container-low active:scale-[0.99] text-left cursor-pointer"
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
                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
                            {saved.label}
                          </span>
                          {isDefault && (
                            <span className="rounded-full bg-light-secondary-container text-light-on-secondary-container px-2 py-0.5 font-body text-[11px] font-medium shrink-0">
                              Mặc định
                            </span>
                          )}
                        </div>
                        <span className="font-body text-[12px] text-light-on-surface-variant truncate">
                          {saved.id === 'office-ndc'
                            ? 'Tầng 6, 128 Nguyễn Đình Chiểu, Q.3'
                            : '45/12 Lê Văn Sỹ, P.13, Phú Nhuận'}
                        </span>
                      </div>
                      <Icon
                        name="chevron_right"
                        className="text-[18px] text-light-on-surface-variant shrink-0"
                      />
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Account Menu Shortcuts */}
            <section className="flex flex-col gap-2">
              <h2 className="font-headline text-[20px] leading-[28px] text-light-on-surface">
                Quản lý & Ưu đãi
              </h2>

              <div className="rounded-2xl bg-light-surface-container-lowest shadow-sm divide-y divide-light-outline-variant/40 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setActiveSheet('history')}
                  className="w-full flex items-center justify-between gap-3 p-3.5 hover:bg-light-surface-container-low active:bg-light-surface-container-low text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon name="receipt_long" className="text-[20px] text-light-primary shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
                        Lịch sử đơn hàng
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                        12 đơn đã giao • {isOrderActive ? '1 đơn đang giao' : 'Không có đơn đang giao'}
                      </span>
                    </div>
                  </div>
                  <Icon
                    name="chevron_right"
                    className="text-[18px] text-light-on-surface-variant shrink-0"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSheet('vouchers')}
                  className="w-full flex items-center justify-between gap-3 p-3.5 hover:bg-light-surface-container-low active:bg-light-surface-container-low text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      name="confirmation_number"
                      className="text-[20px] text-light-tertiary shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
                        Mã giảm giá của bạn
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                        {appliedVoucher
                          ? `Đang áp dụng ${appliedVoucher.code} (-${formatVND(appliedVoucher.discount)})`
                          : `${([] as Voucher[]).length} mã giảm 20.000đ đang khả dụng`}
                      </span>
                    </div>
                  </div>
                  <Icon
                    name="chevron_right"
                    className="text-[18px] text-light-on-surface-variant shrink-0"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('support-chat')}
                  className="w-full flex items-center justify-between gap-3 p-3.5 hover:bg-light-surface-container-low active:bg-light-surface-container-low text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon name="chat" className="text-[20px] text-light-primary shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
                        Nhắn riêng cho CSKH
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        Hỗ trợ đổi địa chỉ, hóa đơn & góp ý
                      </span>
                    </div>
                  </div>
                  <Icon
                    name="chevron_right"
                    className="text-[18px] text-light-on-surface-variant shrink-0"
                  />
                </button>
              </div>
            </section>

            {/* Settings & Sign Out */}
            <section className="rounded-2xl bg-light-surface-container-low p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  name="notifications_active"
                  className="text-[20px] text-light-primary shrink-0"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-body text-[16px] leading-[22px] font-semibold text-light-on-surface">
                    Thông báo giao hàng
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant">
                    Báo khi tài xế cách bạn 200 m
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={deliveryNotifEnabled}
                aria-label="Bật thông báo giao hàng"
                onClick={onToggleDeliveryNotif}
                className={`w-12 h-7 rounded-full p-1 flex items-center transition-colors duration-150 shrink-0 cursor-pointer ${
                  deliveryNotifEnabled
                    ? 'bg-light-primary justify-end'
                    : 'bg-light-surface-variant justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-light-on-primary shadow-sm" />
              </button>
            </section>

            <div className="pt-1 pb-2 flex justify-center">
              <button
                type="button"
                onClick={() => setActiveSheet('signout')}
                className="rounded-full px-6 py-2.5 font-body text-[14px] font-semibold text-light-error hover:bg-light-error-container/50 active:scale-95 transition-all cursor-pointer"
              >
                Đăng xuất
              </button>
            </div>
          </>
        )}
      </main>

      {/* In-Frame Bottom Sheets for Profile Actions */}
      <AnimatePresence>
        {activeSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            onClick={() => setActiveSheet(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 360 }}
              className="w-full max-h-[85%] bg-light-surface rounded-t-3xl shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 pt-3 pb-3 border-b border-light-outline-variant/40 bg-light-surface-container-lowest">
                <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto mb-3" />
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-lg text-light-on-surface">
                    {activeSheet === 'edit' && 'Chỉnh sửa hồ sơ'}
                    {activeSheet === 'history' && 'Lịch sử đơn hàng'}
                    {activeSheet === 'vouchers' && 'Mã giảm giá của bạn'}
                    {activeSheet === 'signout' && 'Đăng xuất tài khoản?'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Đóng"
                    className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center active:scale-95 cursor-pointer"
                  >
                    <Icon name="close" className="text-lg" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                {activeSheet === 'edit' && (
                  <form onSubmit={handleSaveProfile} className="flex flex-col gap-3.5">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-medium text-light-on-surface-variant">
                        Họ và tên
                      </span>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        required
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-medium text-light-on-surface-variant">
                        Số điện thoại nhận hàng
                      </span>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                      />
                    </label>
                    <button
                      type="submit"
                      className="mt-2 w-full rounded-full bg-light-primary text-light-on-primary py-3 text-sm font-semibold shadow-sm active:scale-[0.98] cursor-pointer"
                    >
                      Lưu thay đổi
                    </button>
                  </form>
                )}

                {activeSheet === 'history' && (
                  <div className="flex flex-col gap-3">
                    {/* Active Order Shortcut */}
                    <div className="rounded-2xl bg-light-primary-container/50 p-3.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-light-on-primary-container tabular-nums">
                          {activeOrder.id} • {isOrderActive ? 'Đang giao' : 'Hoàn tất'}
                        </span>
                        <span className="font-mono text-xs font-semibold text-light-primary tabular-nums">
                          {formatVND(activeOrder.total)}
                        </span>
                      </div>
                      <p className="text-xs text-light-on-surface">
                        {activeOrder.itemsSummary}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSheet(null);
                          onNavigate('order-tracking');
                        }}
                        className="self-start rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 text-xs font-semibold active:scale-95 cursor-pointer"
                      >
                        Theo dõi trực tiếp
                      </button>
                    </div>

                    {/* Past Delivered Orders */}
                    {pastOrders.map((past) => (
                      <div
                        key={past.id}
                        className="rounded-2xl bg-light-surface-container-lowest p-3.5 shadow-sm flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-medium text-light-on-surface-variant tabular-nums">
                            {past.id} • {past.date}
                          </span>
                          <span className="font-mono text-xs font-semibold text-light-primary tabular-nums">
                            {formatVND(past.total)}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-light-on-surface">
                          {past.itemsSummary}
                        </p>
                        <div className="flex items-center justify-between pt-0.5">
                          <span className="text-xs text-light-on-surface-variant">
                            {past.storeShortName}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSheet(null);
                              onReorderPastOrder(past);
                            }}
                            className="rounded-full bg-light-primary-container text-light-on-primary-container px-3.5 py-1.5 text-xs font-semibold active:scale-95 cursor-pointer"
                          >
                            Đặt lại món
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeSheet === 'vouchers' && (
                  <div className="flex flex-col gap-3">
                    {([] as Voucher[]).map((voucher) => {
                      const isApplied = appliedVoucher?.id === voucher.id;
                      return (
                        <div
                          key={voucher.id}
                          className={`rounded-2xl p-3.5 shadow-sm border flex flex-col gap-2 ${
                            isApplied
                              ? 'bg-light-primary-container/40 border-light-primary'
                              : 'bg-light-surface-container-lowest border-light-outline-variant/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-light-tertiary">
                              {voucher.code}
                            </span>
                            <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                              {voucher.expiry}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-light-on-surface">
                              {voucher.title}
                            </h3>
                            <p className="text-xs text-light-on-surface-variant mt-0.5">
                              {voucher.desc}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-xs text-light-on-surface-variant tabular-nums">
                              Đơn tối thiểu {formatVND(voucher.minOrder)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onApplyVoucher(isApplied ? null : voucher);
                                setActiveSheet(null);
                              }}
                              className={`rounded-full px-4 py-1.5 text-xs font-semibold active:scale-95 cursor-pointer ${
                                isApplied
                                  ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                                  : 'bg-light-primary text-light-on-primary'
                              }`}
                            >
                              {isApplied ? 'Bỏ chọn' : 'Áp dụng ngay'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeSheet === 'signout' && (
                  <div className="flex flex-col gap-4">
                    <p className="text-sm text-light-on-surface-variant">
                      Bạn có chắc muốn đăng xuất khỏi tài khoản {profile.name} không? Bạn vẫn có thể đăng nhập lại bất cứ lúc nào.
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveSheet(null)}
                        className="rounded-full bg-light-surface-container-low text-light-on-surface py-3 text-sm font-semibold active:scale-95 cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateProfile({ signedIn: false });
                          setActiveSheet(null);
                          onNavigate('login');
                        }}
                        className="rounded-full bg-light-error text-light-on-error py-3 text-sm font-semibold active:scale-95 cursor-pointer"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
