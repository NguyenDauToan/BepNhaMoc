import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { formatVND } from '../data/bepNhaMocData';
import { CartItem, DeliveryAddress, StoreBranch, Voucher } from '../types';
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
  appliedVoucher: Voucher | null;
  onRemoveVoucher: () => void;
  onChangeAddress: () => void;
  onChangeStore: () => void;
  checkoutBusy?: boolean;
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
  appliedVoucher,
  onRemoveVoucher,
  onChangeAddress,
  onChangeStore,
  onPlaceOrder, checkoutBusy,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BANK'>('COD');
  const [orderNote, setOrderNote] = useState(deliveryAddress.driverNote);

  useEffect(() => {
    setOrderNote(deliveryAddress.driverNote);
  }, [deliveryAddress.driverNote]);

  const subtotal = items.reduce((sum, item) => {
    const extrasPrice = item.extras.reduce((eSum, ex) => eSum + ex.price, 0);
    return sum + (item.basePrice + extrasPrice) * item.quantity;
  }, 0);
  const deliveryFee = items.length > 0 ? 12000 : 0;
  const voucherDiscount =
    appliedVoucher && subtotal >= appliedVoucher.minOrder
      ? appliedVoucher.discount
      : 0;
  const total = Math.max(0, subtotal + deliveryFee - voucherDiscount);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 360 }}
            className="w-full max-h-[88%] bg-light-surface rounded-t-3xl shadow-2xl flex flex-col overflow-hidden border-t border-light-outline-variant/40"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle & Header */}
            <div className="px-4 pt-3 pb-3 border-b border-light-outline-variant/40 bg-light-surface-container-lowest">
              <div className="w-10 h-1 rounded-full bg-light-outline-variant mx-auto mb-3" />
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2
                    id="cart-drawer-title"
                    className="font-headline text-lg text-light-on-surface"
                  >
                    Giỏ hàng của bạn
                  </h2>
                  <p className="text-xs text-light-on-surface-variant truncate">
                    {selectedStore.shortName} • Dự kiến {selectedStore.etaRangeLabel}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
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
                    className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
                  >
                    <Icon name="close" className="text-xl" />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 flex flex-col gap-3.5">
              {items.length === 0 ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
                    <Icon name="shopping_bag" className="text-3xl" />
                  </div>
                  <p className="font-title text-base font-semibold text-light-on-surface">
                    Giỏ hàng đang trống
                  </p>
                  <p className="text-xs text-light-on-surface-variant max-w-[240px]">
                    Chọn cơm tấm, bún thịt nướng hoặc trà tắc để bếp chuẩn bị giao nóng nhé.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-1 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold active:scale-95 cursor-pointer"
                  >
                    Xem thực đơn
                  </button>
                </div>
              ) : (
                <>
                  {/* Delivery & Kitchen Summary */}
                  <div className="rounded-2xl bg-light-surface-container-low p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon
                          name="storefront"
                          className="text-lg text-light-primary shrink-0"
                        />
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
                        className="text-xs font-semibold text-light-primary shrink-0 cursor-pointer"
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
                        className="text-xs font-semibold text-light-primary shrink-0 cursor-pointer"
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
                            className="w-14 h-14 rounded-xl object-cover shrink-0"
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
                            <p className="font-mono text-xs text-light-primary font-medium mt-0.5 tabular-nums">
                              {formatVND(unitPrice * item.quantity)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label={`Giảm số lượng ${item.name}`}
                              className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center active:scale-95 cursor-pointer"
                            >
                              <Icon
                                name={item.quantity === 1 ? 'delete' : 'remove'}
                                className="text-base"
                              />
                            </button>
                            <span className="font-mono text-sm font-semibold w-5 text-center tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label={`Tăng số lượng ${item.name}`}
                              className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center active:scale-95 cursor-pointer"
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
                      <span className="font-mono tabular-nums">
                        {formatVND(deliveryFee)}
                      </span>
                    </div>
                    {appliedVoucher && (
                      <div className="flex items-center justify-between text-light-tertiary">
                        <span className="flex items-center gap-1.5 text-xs font-medium">
                          <span>Mã {appliedVoucher.code}</span>
                          <button
                            type="button"
                            onClick={onRemoveVoucher}
                            className="underline text-light-on-surface-variant cursor-pointer"
                          >
                            Bỏ
                          </button>
                        </span>
                        <span className="font-mono tabular-nums text-xs font-semibold">
                          {voucherDiscount > 0
                            ? `-${formatVND(voucherDiscount)}`
                            : `Chưa đủ ${formatVND(appliedVoucher.minOrder)}`}
                        </span>
                      </div>
                    )}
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
              <div className="px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-light-surface-container-lowest border-t border-light-outline-variant/40">
                <button
                  type="button"
                  disabled={checkoutBusy}
                  onClick={() => onPlaceOrder(paymentMethod, orderNote)}
                  className="w-full rounded-full bg-light-primary text-light-on-primary px-5 py-3.5 font-body text-sm font-semibold shadow-md flex items-center justify-between active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <span>Đặt giao ngay</span>
                  <span className="font-mono tabular-nums">{formatVND(total)}</span>
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
