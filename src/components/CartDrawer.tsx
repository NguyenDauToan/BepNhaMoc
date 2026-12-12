import React, { useState } from 'react';
import { formatVND } from '../data/bepNhaMocData';
import { CartItem, DeliveryAddress, StoreBranch } from '../types';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onClearCart: () => void;
  selectedStore: StoreBranch;
  deliveryAddress: DeliveryAddress;
  onChangeAddress: () => void;
  onChangeStore: () => void;
  onPlaceOrder: (paymentMethod: 'COD' | 'BANK', note: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onClearCart,
  selectedStore,
  deliveryAddress,
  onChangeAddress,
  onChangeStore,
  onPlaceOrder,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BANK'>('COD');
  const [orderNote, setOrderNote] = useState(deliveryAddress.driverNote);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const extrasPrice = item.extras.reduce((eSum, ex) => eSum + ex.price, 0);
    return sum + (item.basePrice + extrasPrice) * item.quantity;
  }, 0);
  const deliveryFee = items.length > 0 ? 12000 : 0;
  const total = subtotal + deliveryFee;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] md:max-w-lg max-h-[90vh] bg-light-surface rounded-t-3xl md:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-light-outline-variant/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (mobile) & Header */}
        <div className="px-5 pt-3 pb-3 border-b border-light-outline-variant/40 bg-light-surface-container-lowest">
          <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto mb-3 md:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 id="cart-drawer-title" className="font-headline text-xl text-light-on-surface">
                Giỏ hàng của bạn
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                {selectedStore.name} • Dự kiến {selectedStore.etaRangeLabel}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="px-3 py-1.5 rounded-full text-xs font-medium text-light-error hover:bg-light-error-container/60 transition-colors cursor-pointer"
                >
                  Xóa hết
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng giỏ hàng"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                <Icon name="close" className="text-xl" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
          {items.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
                <Icon name="shopping_bag" className="text-3xl" />
              </div>
              <p className="font-title text-base font-semibold text-light-on-surface">
                Giỏ hàng đang trống
              </p>
              <p className="text-sm text-light-on-surface-variant max-w-xs">
                Chọn vài món cơm tấm, bún thịt nướng hoặc trà tắc để bếp chuẩn bị giao nóng nhé.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold cursor-pointer"
              >
                Xem thực đơn
              </button>
            </div>
          ) : (
            <>
              {/* Delivery & Kitchen Summary */}
              <div className="rounded-2xl bg-light-surface-container-low p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon name="storefront" className="text-lg text-light-primary shrink-0" />
                    <span className="text-sm font-medium text-light-on-surface truncate">
                      {selectedStore.shortName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onChangeStore();
                    }}
                    className="text-xs font-semibold text-light-primary hover:underline shrink-0 cursor-pointer"
                  >
                    Đổi bếp
                  </button>
                </div>
                <div className="h-px bg-light-outline-variant/40" />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      name="location_on"
                      filled
                      className="text-lg text-light-tertiary shrink-0"
                    />
                    <span className="text-sm font-medium text-light-on-surface truncate">
                      {deliveryAddress.shortAddress}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onChangeAddress();
                    }}
                    className="text-xs font-semibold text-light-primary hover:underline shrink-0 cursor-pointer"
                  >
                    Đổi địa chỉ
                  </button>
                </div>
              </div>

              {/* Cart Items */}
              <div className="flex flex-col gap-2.5">
                {items.map((item) => {
                  const unitPrice =
                    item.basePrice + item.extras.reduce((s, e) => s + e.price, 0);
                  return (
                    <div
                      key={item.key}
                      className="rounded-2xl bg-light-surface-container-lowest p-3 shadow-sm flex items-center gap-3"
                    >
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                        fallbackLabel={item.name}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-light-on-surface truncate">
                          {item.name}
                        </h3>
                        {item.extras.length > 0 && (
                          <p className="text-xs text-light-on-surface-variant line-clamp-1">
                            + {item.extras.map((e) => e.label).join(', ')}
                          </p>
                        )}
                        {item.note && (
                          <p className="text-xs text-light-secondary italic line-clamp-1">
                            “{item.note}”
                          </p>
                        )}
                        <p className="font-mono text-xs text-light-primary font-medium mt-1 tabular-nums">
                          {formatVND(unitPrice * item.quantity)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Giảm số lượng ${item.name}`}
                          className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                        >
                          <Icon name={item.quantity === 1 ? 'delete' : 'remove'} className="text-base" />
                        </button>
                        <span className="font-mono text-sm font-semibold w-5 text-center tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Tăng số lượng ${item.name}`}
                          className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center hover:opacity-90 cursor-pointer"
                        >
                          <Icon name="add" className="text-base" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Driver Note */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-light-on-surface-variant">
                  Ghi chú cho bếp & tài xế
                </span>
                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Ví dụ: Giao tại sảnh A, thêm nước mắm ớt..."
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              {/* Payment Method */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-light-on-surface-variant">
                  Phương thức thanh toán
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={`rounded-xl px-3 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'bg-light-primary-container text-light-on-primary-container border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                    }`}
                  >
                    <Icon name="payments" className="text-base" />
                    <span>Tiền mặt (COD)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('BANK')}
                    className={`rounded-xl px-3 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                      paymentMethod === 'BANK'
                        ? 'bg-light-primary-container text-light-on-primary-container border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                    }`}
                  >
                    <Icon name="qr_code_2" className="text-base" />
                    <span>Chuyển khoản QR</span>
                  </button>
                </div>
              </div>

              {/* Fee Breakdown */}
              <div className="rounded-2xl bg-light-surface-container-lowest p-3.5 flex flex-col gap-1.5 text-sm">
                <div className="flex items-center justify-between text-light-on-surface-variant">
                  <span>Tạm tính</span>
                  <span className="font-mono tabular-nums">{formatVND(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-light-on-surface-variant">
                  <span>Phí giao hàng ({selectedStore.distanceLabel})</span>
                  <span className="font-mono tabular-nums">{formatVND(deliveryFee)}</span>
                </div>
                <div className="h-px bg-light-outline-variant/40 my-1" />
                <div className="flex items-center justify-between font-semibold text-light-on-surface text-base">
                  <span>Tổng thanh toán</span>
                  <span className="font-mono text-light-primary tabular-nums">
                    {formatVND(total)}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Sticky CTA */}
        {items.length > 0 && (
          <div className="px-5 py-3.5 bg-light-surface-container-lowest border-t border-light-outline-variant/40">
            <button
              type="button"
              onClick={() => onPlaceOrder(paymentMethod, orderNote)}
              className="w-full rounded-full bg-light-primary text-light-on-primary px-5 py-3.5 font-body text-sm font-semibold shadow-md flex items-center justify-between hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
            >
              <span>Đặt giao ngay</span>
              <span className="font-mono tabular-nums">{formatVND(total)}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
