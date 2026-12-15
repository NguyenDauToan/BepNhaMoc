import React, { useEffect, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { UrbanMapCanvas } from '../components/UrbanMapCanvas';
import { formatVND } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { ActiveOrder, OrderStage, ScreenId } from '../types';

interface OrderTrackingScreenProps {
  order: ActiveOrder;
  onUpdateStage: (stage: OrderStage) => void;
  onNavigate: (screen: ScreenId) => void;
}

const STAGE_META: Array<{ label: string; headline: string }> = [
  { label: 'Đã nhận', headline: 'Bếp đã tiếp nhận đơn hàng' },
  { label: 'Đang nấu', headline: 'Đầu bếp đang chế biến nóng' },
  { label: 'Đang giao', headline: 'Tài xế đang trên đường giao' },
  { label: 'Hoàn tất', headline: 'Đơn hàng đã giao thành công' },
];

// Matches UrbanMapCanvas tracking route segments exactly:
// 0..0.2: (23%, 60%) -> (23%, 52%)
// 0.2..0.6: (23%, 52%) -> (61%, 52%)
// 0.6..0.8: (61%, 52%) -> (61%, 33%)
// 0.8..1.0: (61%, 33%) -> (76%, 33%)
function getDriverPercent(progress: number): { x: number; y: number } {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0.2) {
    const t = p / 0.2;
    return { x: 23, y: 60 - 8 * t };
  }
  if (p <= 0.6) {
    const t = (p - 0.2) / 0.4;
    return { x: 23 + 38 * t, y: 52 };
  }
  if (p <= 0.8) {
    const t = (p - 0.6) / 0.2;
    return { x: 61, y: 52 - 19 * t };
  }
  const t = (p - 0.8) / 0.2;
  return { x: 61 + 15 * t, y: 33 };
}

export const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({
  order,
  onUpdateStage,
  onNavigate,
}) => {
  const [routeProgress, setRouteProgress] = useState(() =>
    order.stage === 3 ? 1 : order.stage === 2 ? 0.42 : 0.04,
  );
  const [showCallSheet, setShowCallSheet] = useState(false);

  useEffect(() => {
    if (order.stage === 3) {
      setRouteProgress(1);
      return;
    }
    if (order.stage < 2) {
      setRouteProgress(0.04);
      return;
    }
    const timer = setInterval(() => {
      setRouteProgress((prev) => {
        if (prev >= 0.92) return 0.42;
        return Number((prev + 0.015).toFixed(3));
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [order.stage]);

  const driverPct = getDriverPercent(routeProgress);
  const remainingMinutes =
    order.stage === 3
      ? 0
      : order.stage === 2
        ? Math.max(1, Math.round((1 - routeProgress) * 14))
        : order.etaMinutes;
  const remainingMeters =
    order.stage === 3
      ? 0
      : order.stage === 2
        ? Math.max(80, Math.round((1 - routeProgress) * 1100))
        : order.distanceMeters;

  const etaPillText =
    order.stage === 3
      ? 'Đã giao tận nơi'
      : order.stage < 2
        ? `Đang chuẩn bị • ${order.etaMinutes + 6} phút`
        : `Còn ${remainingMinutes} phút • ${remainingMeters} m`;

  const handleCallDriver = () => {
    const sanitized = order.driver.phone.replace(/\s+/g, '');
    setShowCallSheet(false);
    Linking.openURL(`tel:${sanitized}`).catch(() => {
      // ignore if dialer unavailable
    });
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Half: Live Route Map */}
        <View style={styles.mapSection}>
          <UrbanMapCanvas variant="tracking" trackingProgress={routeProgress} />

          {/* Floating ETA Pill & Order ID */}
          <View style={styles.topOverlay}>
            <View style={styles.etaPill}>
              <View style={styles.liveDot} />
              <Text style={styles.etaText}>{etaPillText}</Text>
            </View>
            <View style={styles.orderIdPill}>
              <Text style={styles.orderIdText}>{order.id}</Text>
            </View>
          </View>

          {/* Store Origin Pin */}
          <View style={[styles.pinCenter, { left: '23%', top: '60%' }]}>
            <View style={styles.storePin}>
              <Icon name="storefront" size={16} color={COLORS.primary} filled />
            </View>
          </View>

          {/* Live Moving Driver Scooter Pin */}
          <View
            style={[
              styles.driverAnchor,
              { left: `${driverPct.x}%`, top: `${driverPct.y}%` },
            ]}
          >
            <View style={styles.driverRing}>
              <View style={styles.driverPin}>
                <Icon
                  name="two_wheeler"
                  size={20}
                  color={COLORS.onPrimary}
                  filled
                />
              </View>
            </View>
          </View>

          {/* Customer Destination Pin */}
          <View style={[styles.pinCenter, { left: '76%', top: '33%' }]}>
            <View style={styles.homePin}>
              <Icon name="home" size={16} color={COLORS.onTertiary} filled />
            </View>
          </View>

          <View style={styles.mapBadge}>
            <Text style={styles.mapBadgeText}>Google Maps Live</Text>
          </View>
        </View>

        {/* Bottom Sheet: Live Order Progress & Driver Info */}
        <View style={styles.sheetBody}>
          <View style={styles.sheetHandle} />

          {/* Status Header & 4-Step Progress */}
          <View style={styles.card}>
            <View style={styles.statusHeader}>
              <View style={styles.statusTextCol}>
                <Text style={styles.statusHeadline}>
                  {STAGE_META[order.stage].headline}
                </Text>
                <Text style={styles.statusSub}>
                  {order.stage === 3
                    ? `Đã giao tới ${order.deliveryShortAddress}`
                    : `Dự kiến đến ${order.deliveryShortAddress} lúc ${order.etaClock}`}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  onUpdateStage(((order.stage + 1) % 4) as OrderStage)
                }
                style={({ pressed }) => [
                  styles.nextStageBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.nextStageText}>
                  {order.stage === 3 ? 'Xem lại' : 'Chặng kế'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.stepsRow}>
              {STAGE_META.map((step, idx) => {
                const reached = idx <= order.stage;
                return (
                  <Pressable
                    key={step.label}
                    onPress={() => onUpdateStage(idx as OrderStage)}
                    style={styles.stepItem}
                  >
                    <View
                      style={[
                        styles.stepBar,
                        reached && styles.stepBarReached,
                      ]}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.stepLabel,
                        reached && styles.stepLabelReached,
                      ]}
                    >
                      {step.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Driver Info Card */}
          <View style={styles.driverCard}>
            <View style={styles.driverLeft}>
              <SafeImage
                uri={order.driver.avatar}
                alt={`Tài xế ${order.driver.name}`}
                fallbackType="avatar"
                style={styles.driverAvatar}
              />
              <View style={styles.driverTextCol}>
                <Text numberOfLines={1} style={styles.driverName}>
                  {order.driver.name}
                </Text>
                <Text numberOfLines={1} style={styles.driverMeta}>
                  {order.driver.rating} ★ • Biển số {order.driver.plate}
                </Text>
              </View>
            </View>

            <View style={styles.driverActions}>
              <Pressable
                onPress={() => setShowCallSheet(true)}
                accessibilityLabel="Gọi điện cho tài xế"
                style={({ pressed }) => [
                  styles.callIconBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Icon name="call" size={18} color={COLORS.onPrimaryContainer} />
              </Pressable>
              <Pressable
                onPress={() => onNavigate('support-chat')}
                accessibilityLabel="Nhắn tin CSKH về đơn hàng"
                style={({ pressed }) => [
                  styles.chatIconBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Icon
                  name="chat"
                  size={18}
                  color={COLORS.onSecondaryContainer}
                />
              </Pressable>
            </View>
          </View>

          {/* Order Summary + CSKH Escalation */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>Chi tiết đơn hàng</Text>
              <Text style={styles.summaryPrice}>{formatVND(order.total)}</Text>
            </View>
            <Text style={styles.summaryItems}>{order.itemsSummary}</Text>
            <View style={styles.summaryMetaRow}>
              <Text style={styles.summaryMeta}>{order.storeShortName}</Text>
              <Text style={styles.summaryMeta}>·</Text>
              <Text style={styles.summaryMeta}>
                {order.paymentMethod === 'COD'
                  ? 'Thanh toán tiền mặt'
                  : 'Chuyển khoản QR'}
              </Text>
            </View>
            <Pressable
              onPress={() => onNavigate('support-chat')}
              style={({ pressed }) => [
                styles.cskhLinkRow,
                pressed && styles.pressedSoft,
              ]}
            >
              <Icon name="support_agent" size={18} color={COLORS.primary} />
              <Text style={styles.cskhLinkText}>
                Cần hỗ trợ đơn này? Nhắn riêng cho CSKH
              </Text>
            </Pressable>
          </View>

          {order.stage === 3 ? (
            <Pressable
              onPress={() => onNavigate('home')}
              style={({ pressed }) => [
                styles.reorderBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.reorderBtnText}>Đặt thêm món mới</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>

      {/* Call Driver Bottom Sheet */}
      <BottomSheet
        visible={showCallSheet}
        onClose={() => setShowCallSheet(false)}
      >
        <View style={styles.callSheetBody}>
          <View style={styles.sheetHandle} />
          <SafeImage
            uri={order.driver.avatar}
            alt={order.driver.name}
            fallbackType="avatar"
            style={styles.callAvatar}
          />
          <View style={styles.callHeaderText}>
            <Text style={styles.callTitle}>Gọi tài xế {order.driver.name}</Text>
            <Text style={styles.callPhone}>{order.driver.phone}</Text>
          </View>
          <Text style={styles.callDesc}>
            Số điện thoại đã được bảo mật qua tổng đài Bếp Nhà Mộc.
          </Text>
          <View style={styles.callBtnRow}>
            <Pressable
              onPress={() => setShowCallSheet(false)}
              style={({ pressed }) => [
                styles.sheetCancelBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.sheetCancelText}>Đóng</Text>
            </Pressable>
            <Pressable
              onPress={handleCallDriver}
              style={({ pressed }) => [
                styles.sheetCallBtn,
                pressed && styles.pressed,
              ]}
            >
              <Icon name="call" size={16} color={COLORS.onPrimary} />
              <Text style={styles.sheetCallText}>Gọi ngay</Text>
            </Pressable>
          </View>
        </View>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
    position: 'relative',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  mapSection: {
    width: '100%',
    height: 315,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceVariant,
  },
  topOverlay: {
    position: 'relative',
    zIndex: 10,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    ...SHADOWS.md,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: RADII.full,
    backgroundColor: COLORS.success,
  },
  etaText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
    fontVariant: ['tabular-nums'],
  },
  orderIdPill: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...SHADOWS.md,
  },
  orderIdText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  pinCenter: {
    position: 'absolute',
    marginLeft: -16,
    marginTop: -16,
    zIndex: 10,
  },
  storePin: {
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  homePin: {
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: COLORS.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  driverAnchor: {
    position: 'absolute',
    marginLeft: -24,
    marginTop: -24,
    zIndex: 20,
  },
  driverRing: {
    width: 48,
    height: 48,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  driverPin: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapBadge: {
    position: 'absolute',
    left: 16,
    bottom: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: RADII.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 10,
    ...SHADOWS.sm,
  },
  mapBadgeText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  sheetBody: {
    marginTop: -16,
    borderTopLeftRadius: RADII.xxl,
    borderTopRightRadius: RADII.xxl,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 14,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: RADII.full,
    backgroundColor: COLORS.outlineVariant,
    alignSelf: 'center',
  },
  card: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 16,
    gap: 12,
    ...SHADOWS.sm,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusTextCol: {
    flex: 1,
  },
  statusHeadline: {
    fontFamily: FONTS.headline,
    fontSize: 20,
    lineHeight: 28,
    color: COLORS.onSurface,
  },
  statusSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  nextStageBtn: {
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  nextStageText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  stepsRow: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: 4,
  },
  stepItem: {
    flex: 1,
    gap: 5,
  },
  stepBar: {
    height: 6,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceVariant,
  },
  stepBarReached: {
    backgroundColor: COLORS.primary,
  },
  stepLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  stepLabelReached: {
    color: COLORS.primary,
  },
  driverCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...SHADOWS.sm,
  },
  driverLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: RADII.full,
  },
  driverTextCol: {
    flex: 1,
  },
  driverName: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  driverMeta: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  driverActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  callIconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatIconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 16,
    gap: 8,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryTitle: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  summaryPrice: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  summaryItems: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.onSurfaceVariant,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  summaryMeta: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  cskhLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
  },
  cskhLinkText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  reorderBtn: {
    width: '100%',
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  reorderBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  callSheetBody: {
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 22,
    alignItems: 'center',
    gap: 12,
  },
  callAvatar: {
    width: 64,
    height: 64,
    borderRadius: RADII.full,
    marginTop: 4,
  },
  callHeaderText: {
    alignItems: 'center',
  },
  callTitle: {
    fontFamily: FONTS.body,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
    textAlign: 'center',
  },
  callPhone: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    color: COLORS.primary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  callDesc: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  callBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    paddingTop: 6,
  },
  sheetCancelBtn: {
    flex: 1,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCancelText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  sheetCallBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCallText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  pressedSoft: {
    opacity: 0.75,
  },
});
