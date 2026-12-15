import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatVND } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { CartItem, DeliveryAddress, StoreBranch, Voucher } from '../types';
import { BottomSheet } from './BottomSheet';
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
  onPlaceOrder,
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
    <BottomSheet
      visible={open}
      title="Giỏ hàng của bạn"
      subtitle={`${selectedStore.shortName} • Dự kiến ${selectedStore.etaRangeLabel}`}
      onClose={onClose}
      rightAction={
        items.length > 0 ? (
          <Pressable onPress={onClearCart} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>Xóa hết</Text>
          </Pressable>
        ) : null
      }
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconCircle}>
              <Icon name="shopping_bag" size={30} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
            <Text style={styles.emptyDesc}>
              Chọn cơm tấm, bún thịt nướng hoặc trà tắc để bếp chuẩn bị giao nóng nhé.
            </Text>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.primaryPillBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryPillBtnText}>Xem thực đơn</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Delivery & Kitchen Summary */}
            <View style={styles.summaryBox}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryRowLeft}>
                  <Icon name="storefront" size={18} color={COLORS.primary} />
                  <Text numberOfLines={1} style={styles.summaryText}>
                    {selectedStore.shortName}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    onClose();
                    onChangeStore();
                  }}
                >
                  <Text style={styles.linkText}>Đổi bếp</Text>
                </Pressable>
              </View>
              <View style={styles.hairline} />
              <View style={styles.summaryRow}>
                <View style={styles.summaryRowLeft}>
                  <Icon
                    name="location_on"
                    filled
                    size={18}
                    color={COLORS.tertiary}
                  />
                  <Text numberOfLines={1} style={styles.summaryText}>
                    {deliveryAddress.shortAddress}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    onClose();
                    onChangeAddress();
                  }}
                >
                  <Text style={styles.linkText}>Đổi địa chỉ</Text>
                </Pressable>
              </View>
            </View>

            {/* Cart Items */}
            <View style={styles.itemList}>
              {items.map((item) => {
                const unitPrice =
                  item.basePrice + item.extras.reduce((s, e) => s + e.price, 0);
                return (
                  <View key={item.key} style={styles.cartItemCard}>
                    <SafeImage
                      uri={item.image}
                      alt={item.name}
                      style={styles.itemImg}
                      fallbackLabel={item.name}
                    />
                    <View style={styles.itemBody}>
                      <Text numberOfLines={1} style={styles.itemTitle}>
                        {item.name}
                      </Text>
                      {item.extras.length > 0 ? (
                        <Text numberOfLines={1} style={styles.itemMeta}>
                          + {item.extras.map((e) => e.label).join(', ')}
                        </Text>
                      ) : null}
                      {item.note ? (
                        <Text numberOfLines={1} style={styles.itemNote}>
                          “{item.note}”
                        </Text>
                      ) : null}
                      <Text style={styles.itemPrice}>
                        {formatVND(unitPrice * item.quantity)}
                      </Text>
                    </View>
                    <View style={styles.stepper}>
                      <Pressable
                        onPress={() => onUpdateQty(item.key, -1)}
                        accessibilityLabel={`Giảm số lượng ${item.name}`}
                        style={({ pressed }) => [
                          styles.stepBtnMinus,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Icon
                          name={item.quantity === 1 ? 'delete' : 'remove'}
                          size={16}
                          color={COLORS.onSurface}
                        />
                      </Pressable>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <Pressable
                        onPress={() => onUpdateQty(item.key, 1)}
                        accessibilityLabel={`Tăng số lượng ${item.name}`}
                        style={({ pressed }) => [
                          styles.stepBtnPlus,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Icon
                          name="add"
                          size={16}
                          color={COLORS.onPrimaryContainer}
                        />
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Driver Note */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Ghi chú cho bếp & tài xế</Text>
              <TextInput
                value={orderNote}
                onChangeText={setOrderNote}
                placeholder="Ví dụ: Giao tại sảnh A, thêm nước mắm ớt..."
                placeholderTextColor={COLORS.onSurfaceVariant}
                style={styles.textInput}
              />
            </View>

            {/* Payment Method */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Phương thức thanh toán</Text>
              <View style={styles.payRow}>
                <Pressable
                  onPress={() => setPaymentMethod('COD')}
                  style={[
                    styles.payOption,
                    paymentMethod === 'COD' && styles.payOptionActive,
                  ]}
                >
                  <Icon
                    name="payments"
                    size={16}
                    color={
                      paymentMethod === 'COD'
                        ? COLORS.onPrimaryContainer
                        : COLORS.onSurface
                    }
                  />
                  <Text
                    style={[
                      styles.payOptionText,
                      paymentMethod === 'COD' && styles.payOptionTextActive,
                    ]}
                  >
                    Tiền mặt (COD)
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setPaymentMethod('BANK')}
                  style={[
                    styles.payOption,
                    paymentMethod === 'BANK' && styles.payOptionActive,
                  ]}
                >
                  <Icon
                    name="qr_code_2"
                    size={16}
                    color={
                      paymentMethod === 'BANK'
                        ? COLORS.onPrimaryContainer
                        : COLORS.onSurface
                    }
                  />
                  <Text
                    style={[
                      styles.payOptionText,
                      paymentMethod === 'BANK' && styles.payOptionTextActive,
                    ]}
                  >
                    Chuyển khoản QR
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Fee Breakdown */}
            <View style={styles.feeCard}>
              <View style={styles.feeRow}>
                <Text style={styles.feeLabel}>Tạm tính</Text>
                <Text style={styles.feeMono}>{formatVND(subtotal)}</Text>
              </View>
              <View style={styles.feeRow}>
                <Text style={styles.feeLabel}>
                  Phí giao hàng ({selectedStore.distanceLabel})
                </Text>
                <Text style={styles.feeMono}>{formatVND(deliveryFee)}</Text>
              </View>
              {appliedVoucher ? (
                <View style={styles.feeRow}>
                  <View style={styles.voucherRowLeft}>
                    <Text style={styles.voucherLabel}>
                      Mã {appliedVoucher.code}
                    </Text>
                    <Pressable onPress={onRemoveVoucher}>
                      <Text style={styles.removeVoucherText}>Bỏ</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.voucherAmount}>
                    {voucherDiscount > 0
                      ? `-${formatVND(voucherDiscount)}`
                      : `Chưa đủ ${formatVND(appliedVoucher.minOrder)}`}
                  </Text>
                </View>
              ) : null}
              <View style={styles.hairline} />
              <View style={styles.feeRow}>
                <Text style={styles.totalLabel}>Tổng thanh toán</Text>
                <Text style={styles.totalPrice}>{formatVND(total)}</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {items.length > 0 ? (
        <View style={styles.footer}>
          <Pressable
            onPress={() => onPlaceOrder(paymentMethod, orderNote)}
            style={({ pressed }) => [
              styles.checkoutBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.checkoutBtnText}>Đặt giao ngay</Text>
            <Text style={styles.checkoutBtnMono}>{formatVND(total)}</Text>
          </Pressable>
        </View>
      ) : null}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  clearBtnText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.error,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  emptyBox: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  emptyDesc: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 240,
  },
  primaryPillBtn: {
    marginTop: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  primaryPillBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  summaryBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.lg,
    padding: 12,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  summaryText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.onSurface,
    flex: 1,
  },
  linkText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  hairline: {
    height: 1,
    backgroundColor: COLORS.outlineSoft,
  },
  itemList: {
    gap: 10,
  },
  cartItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.lg,
    padding: 10,
    ...SHADOWS.sm,
  },
  itemImg: {
    width: 56,
    height: 56,
    borderRadius: RADII.md,
  },
  itemBody: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  itemMeta: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  itemNote: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.secondary,
  },
  itemPrice: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepBtnMinus: {
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPlus: {
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
    width: 20,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  textInput: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
  },
  payRow: {
    flexDirection: 'row',
    gap: 8,
  },
  payOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceContainerLowest,
  },
  payOptionActive: {
    backgroundColor: COLORS.primaryContainer,
    borderColor: COLORS.primary,
  },
  payOptionText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  payOptionTextActive: {
    color: COLORS.onPrimaryContainer,
  },
  feeCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.lg,
    padding: 14,
    gap: 8,
  },
  feeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  feeLabel: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
  },
  feeMono: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  voucherRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  voucherLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.tertiary,
  },
  removeVoucherText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
  voucherAmount: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.tertiary,
    fontVariant: ['tabular-nums'],
  },
  totalLabel: {
    fontFamily: FONTS.body,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  totalPrice: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineSoft,
  },
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.md,
  },
  checkoutBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  checkoutBtnMono: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
