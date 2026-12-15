import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BottomSheet } from '../components/BottomSheet';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import {
  AVAILABLE_VOUCHERS,
  formatVND,
  PAST_ORDERS,
  SAVED_ADDRESSES,
} from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import {
  ActiveOrder,
  DeliveryAddress,
  PastOrder,
  ScreenId,
  UserProfile,
  Voucher,
} from '../types';

interface UserProfileScreenProps {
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

  const handleSaveProfile = () => {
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

  const sheetTitle =
    activeSheet === 'edit'
      ? 'Chỉnh sửa hồ sơ'
      : activeSheet === 'history'
        ? 'Lịch sử đơn hàng'
        : activeSheet === 'vouchers'
          ? 'Mã giảm giá của bạn'
          : activeSheet === 'signout'
            ? 'Đăng xuất tài khoản?'
            : '';

  return (
    <View style={styles.root}>
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tài khoản</Text>
        <Pressable
          onPress={() => onNavigate('support-chat')}
          accessibilityLabel="Nhắn tin CSKH"
          style={({ pressed }) => [
            styles.supportBtn,
            pressed && styles.pressed,
          ]}
        >
          <Icon name="support_agent" size={20} color={COLORS.primary} />
        </Pressable>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!profile.signedIn ? (
          <View style={styles.signedOutCard}>
            <View style={styles.signedOutIcon}>
              <Icon
                name="person"
                size={32}
                color={COLORS.onPrimaryContainer}
                filled
              />
            </View>
            <Text style={styles.signedOutTitle}>Bạn đã đăng xuất</Text>
            <Text style={styles.signedOutSub}>
              Đăng nhập lại để dùng điểm Thành viên Thân Thiết, địa chỉ đã lưu
              và mã giảm giá.
            </Text>
            <Pressable
              onPress={() => onNavigate('login')}
              style={({ pressed }) => [
                styles.reloginBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.reloginText}>Đăng nhập / Tạo tài khoản</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* User Identity & Loyalty Card */}
            <View style={styles.identityCard}>
              <SafeImage
                uri={profile.avatar}
                alt={`Ảnh đại diện ${profile.name}`}
                fallbackType="avatar"
                style={styles.avatar}
              />
              <View style={styles.identityInfo}>
                <View style={styles.identityTopRow}>
                  <Text numberOfLines={1} style={styles.userName}>
                    {profile.name}
                  </Text>
                  <Pressable
                    onPress={openEditSheet}
                    accessibilityLabel="Chỉnh sửa hồ sơ"
                    style={({ pressed }) => [
                      styles.editBtn,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Icon
                      name="edit"
                      size={16}
                      color={COLORS.onSurfaceVariant}
                    />
                  </Pressable>
                </View>
                <Text style={styles.userPhone}>{profile.phone}</Text>
                <View style={styles.tierPill}>
                  <Text style={styles.tierText}>
                    {profile.tier} • {profile.points} điểm
                  </Text>
                </View>
              </View>
            </View>

            {/* Saved Google Maps Addresses */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  Địa chỉ Google Maps đã lưu
                </Text>
                <Pressable
                  onPress={() => onNavigate('address-picker')}
                  style={({ pressed }) => [pressed && styles.pressedSoft]}
                >
                  <Text style={styles.pinNewLink}>+ Ghim mới</Text>
                </Pressable>
              </View>

              <View style={styles.savedList}>
                {SAVED_ADDRESSES.map((saved, index) => {
                  const isDefault =
                    deliveryAddress.id === saved.id ||
                    (index === 0 &&
                      !SAVED_ADDRESSES.some(
                        (a) => a.id === deliveryAddress.id,
                      ));
                  const isWork = saved.icon === 'work';
                  return (
                    <Pressable
                      key={saved.id}
                      onPress={() => {
                        onSelectSavedAddress(saved);
                        onNavigate('address-picker');
                      }}
                      style={({ pressed }) => [
                        styles.savedCard,
                        pressed && styles.pressedSoft,
                      ]}
                    >
                      <View
                        style={[
                          styles.savedIcon,
                          {
                            backgroundColor: isWork
                              ? COLORS.primaryContainer
                              : COLORS.secondaryContainer,
                          },
                        ]}
                      >
                        <Icon
                          name={saved.icon}
                          size={18}
                          color={
                            isWork
                              ? COLORS.onPrimaryContainer
                              : COLORS.onSecondaryContainer
                          }
                        />
                      </View>
                      <View style={styles.savedTextCol}>
                        <View style={styles.savedTitleRow}>
                          <Text numberOfLines={1} style={styles.savedLabel}>
                            {saved.label}
                          </Text>
                          {isDefault ? (
                            <View style={styles.defaultBadge}>
                              <Text style={styles.defaultBadgeText}>
                                Mặc định
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text numberOfLines={1} style={styles.savedAddress}>
                          {saved.id === 'office-ndc'
                            ? 'Tầng 6, 128 Nguyễn Đình Chiểu, Q.3'
                            : '45/12 Lê Văn Sỹ, P.13, Phú Nhuận'}
                        </Text>
                      </View>
                      <Icon
                        name="chevron_right"
                        size={18}
                        color={COLORS.onSurfaceVariant}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Account Menu Shortcuts */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quản lý & Ưu đãi</Text>

              <View style={styles.menuCard}>
                <Pressable
                  onPress={() => setActiveSheet('history')}
                  style={({ pressed }) => [
                    styles.menuRow,
                    styles.menuRowBorder,
                    pressed && styles.menuRowPressed,
                  ]}
                >
                  <View style={styles.menuLeft}>
                    <Icon
                      name="receipt_long"
                      size={20}
                      color={COLORS.primary}
                    />
                    <View style={styles.menuTextCol}>
                      <Text style={styles.menuTitle}>Lịch sử đơn hàng</Text>
                      <Text style={styles.menuSub}>
                        12 đơn đã giao •{' '}
                        {isOrderActive
                          ? '1 đơn đang giao'
                          : 'Không có đơn đang giao'}
                      </Text>
                    </View>
                  </View>
                  <Icon
                    name="chevron_right"
                    size={18}
                    color={COLORS.onSurfaceVariant}
                  />
                </Pressable>

                <Pressable
                  onPress={() => setActiveSheet('vouchers')}
                  style={({ pressed }) => [
                    styles.menuRow,
                    styles.menuRowBorder,
                    pressed && styles.menuRowPressed,
                  ]}
                >
                  <View style={styles.menuLeft}>
                    <Icon
                      name="confirmation_number"
                      size={20}
                      color={COLORS.tertiary}
                    />
                    <View style={styles.menuTextCol}>
                      <Text style={styles.menuTitle}>Mã giảm giá của bạn</Text>
                      <Text numberOfLines={1} style={styles.menuSub}>
                        {appliedVoucher
                          ? `Đang áp dụng ${appliedVoucher.code} (-${formatVND(appliedVoucher.discount)})`
                          : `${AVAILABLE_VOUCHERS.length} mã giảm 20.000đ đang khả dụng`}
                      </Text>
                    </View>
                  </View>
                  <Icon
                    name="chevron_right"
                    size={18}
                    color={COLORS.onSurfaceVariant}
                  />
                </Pressable>

                <Pressable
                  onPress={() => onNavigate('support-chat')}
                  style={({ pressed }) => [
                    styles.menuRow,
                    pressed && styles.menuRowPressed,
                  ]}
                >
                  <View style={styles.menuLeft}>
                    <Icon name="chat" size={20} color={COLORS.primary} />
                    <View style={styles.menuTextCol}>
                      <Text style={styles.menuTitle}>Nhắn riêng cho CSKH</Text>
                      <Text style={styles.menuSub}>
                        Hỗ trợ đổi địa chỉ, hóa đơn & góp ý
                      </Text>
                    </View>
                  </View>
                  <Icon
                    name="chevron_right"
                    size={18}
                    color={COLORS.onSurfaceVariant}
                  />
                </Pressable>
              </View>
            </View>

            {/* Delivery Notifications Setting */}
            <View style={styles.notifCard}>
              <View style={styles.notifLeft}>
                <Icon
                  name="notifications_active"
                  size={20}
                  color={COLORS.primary}
                />
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Thông báo giao hàng</Text>
                  <Text style={styles.menuSub}>
                    Báo khi tài xế cách bạn 200 m
                  </Text>
                </View>
              </View>
              <Switch
                value={deliveryNotifEnabled}
                onValueChange={onToggleDeliveryNotif}
                trackColor={{
                  false: COLORS.surfaceVariant,
                  true: COLORS.primary,
                }}
                thumbColor={COLORS.onPrimary}
                ios_backgroundColor={COLORS.surfaceVariant}
                accessibilityLabel="Bật thông báo giao hàng"
              />
            </View>

            {/* Sign Out Button */}
            <View style={styles.signOutWrap}>
              <Pressable
                onPress={() => setActiveSheet('signout')}
                style={({ pressed }) => [
                  styles.signOutBtn,
                  pressed && styles.signOutPressed,
                ]}
              >
                <Text style={styles.signOutText}>Đăng xuất</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      {/* In-Frame Bottom Sheets for Profile Actions */}
      <BottomSheet
        visible={activeSheet !== null}
        title={sheetTitle}
        onClose={() => setActiveSheet(null)}
        maxHeightPct="84%"
      >
        <ScrollView
          contentContainerStyle={styles.sheetScrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activeSheet === 'edit' ? (
            <View style={styles.editForm}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Họ và tên</Text>
                <TextInput
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Nhập họ tên"
                  placeholderTextColor={COLORS.onSurfaceVariant}
                  style={styles.textInput}
                />
              </View>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Số điện thoại nhận hàng</Text>
                <TextInput
                  value={editPhone}
                  onChangeText={setEditPhone}
                  keyboardType="phone-pad"
                  placeholder="0908 412 889"
                  placeholderTextColor={COLORS.onSurfaceVariant}
                  style={[styles.textInput, styles.monoInput]}
                />
              </View>
              <Pressable
                onPress={handleSaveProfile}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Lưu thay đổi</Text>
              </Pressable>
            </View>
          ) : null}

          {activeSheet === 'history' ? (
            <View style={styles.sheetList}>
              <View style={styles.activeHistoryCard}>
                <View style={styles.historyTopRow}>
                  <Text style={styles.activeHistoryId}>
                    {activeOrder.id} • {isOrderActive ? 'Đang giao' : 'Hoàn tất'}
                  </Text>
                  <Text style={styles.historyPrice}>
                    {formatVND(activeOrder.total)}
                  </Text>
                </View>
                <Text style={styles.activeHistoryItems}>
                  {activeOrder.itemsSummary}
                </Text>
                <Pressable
                  onPress={() => {
                    setActiveSheet(null);
                    onNavigate('order-tracking');
                  }}
                  style={({ pressed }) => [
                    styles.trackPillBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.trackPillText}>Theo dõi trực tiếp</Text>
                </Pressable>
              </View>

              {PAST_ORDERS.map((past) => (
                <View key={past.id} style={styles.pastCard}>
                  <View style={styles.historyTopRow}>
                    <Text style={styles.pastId}>
                      {past.id} • {past.date}
                    </Text>
                    <Text style={styles.historyPrice}>
                      {formatVND(past.total)}
                    </Text>
                  </View>
                  <Text style={styles.pastItems}>{past.itemsSummary}</Text>
                  <View style={styles.pastFooter}>
                    <Text style={styles.pastStore}>{past.storeShortName}</Text>
                    <Pressable
                      onPress={() => {
                        setActiveSheet(null);
                        onReorderPastOrder(past);
                      }}
                      style={({ pressed }) => [
                        styles.reorderPillBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.reorderPillText}>Đặt lại món</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {activeSheet === 'vouchers' ? (
            <View style={styles.sheetList}>
              {AVAILABLE_VOUCHERS.map((voucher) => {
                const isApplied = appliedVoucher?.id === voucher.id;
                return (
                  <View
                    key={voucher.id}
                    style={[
                      styles.voucherCard,
                      isApplied && styles.voucherCardApplied,
                    ]}
                  >
                    <View style={styles.historyTopRow}>
                      <Text style={styles.voucherCode}>{voucher.code}</Text>
                      <Text style={styles.voucherExpiry}>{voucher.expiry}</Text>
                    </View>
                    <Text style={styles.voucherTitle}>{voucher.title}</Text>
                    <Text style={styles.voucherDesc}>{voucher.desc}</Text>
                    <View style={styles.pastFooter}>
                      <Text style={styles.pastStore}>
                        Đơn tối thiểu {formatVND(voucher.minOrder)}
                      </Text>
                      <Pressable
                        onPress={() => {
                          onApplyVoucher(isApplied ? null : voucher);
                          setActiveSheet(null);
                        }}
                        style={({ pressed }) => [
                          styles.voucherBtn,
                          isApplied
                            ? styles.voucherBtnOutline
                            : styles.voucherBtnFilled,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.voucherBtnText,
                            isApplied
                              ? styles.voucherBtnTextOutline
                              : styles.voucherBtnTextFilled,
                          ]}
                        >
                          {isApplied ? 'Bỏ chọn' : 'Áp dụng ngay'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}

          {activeSheet === 'signout' ? (
            <View style={styles.signoutSheetBody}>
              <Text style={styles.signoutDesc}>
                Bạn có chắc muốn đăng xuất khỏi tài khoản {profile.name} không?
                Bạn vẫn có thể đăng nhập lại bất cứ lúc nào.
              </Text>
              <View style={styles.signoutRow}>
                <Pressable
                  onPress={() => setActiveSheet(null)}
                  style={({ pressed }) => [
                    styles.cancelBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.cancelBtnText}>Hủy</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    onUpdateProfile({ signedIn: false });
                    setActiveSheet(null);
                    onNavigate('login');
                  }}
                  style={({ pressed }) => [
                    styles.dangerBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.dangerBtnText}>Đăng xuất</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineSoft,
  },
  headerTitle: {
    fontFamily: FONTS.headline,
    fontSize: 24,
    lineHeight: 32,
    color: COLORS.onSurface,
  },
  supportBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 20,
  },
  signedOutCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.sm,
  },
  signedOutIcon: {
    width: 64,
    height: 64,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signedOutTitle: {
    fontFamily: FONTS.body,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  signedOutSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  reloginBtn: {
    marginTop: 6,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    ...SHADOWS.sm,
  },
  reloginText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  identityCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    ...SHADOWS.sm,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: RADII.full,
  },
  identityInfo: {
    flex: 1,
    gap: 4,
  },
  identityTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  userName: {
    fontFamily: FONTS.body,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: COLORS.onSurface,
    flex: 1,
  },
  editBtn: {
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPhone: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  tierPill: {
    alignSelf: 'flex-start',
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 2,
  },
  tierText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onPrimaryContainer,
    fontVariant: ['tabular-nums'],
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FONTS.headline,
    fontSize: 20,
    lineHeight: 28,
    color: COLORS.onSurface,
  },
  pinNewLink: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  savedList: {
    gap: 8,
  },
  savedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 14,
    ...SHADOWS.sm,
  },
  savedIcon: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedTextCol: {
    flex: 1,
  },
  savedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  savedLabel: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  defaultBadge: {
    borderRadius: RADII.full,
    backgroundColor: COLORS.secondaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  defaultBadgeText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.onSecondaryContainer,
  },
  savedAddress: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    marginTop: 1,
  },
  menuCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineSoft,
  },
  menuRowPressed: {
    backgroundColor: COLORS.surfaceContainerLow,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  menuSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  notifCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  notifLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  signOutWrap: {
    alignItems: 'center',
    paddingTop: 4,
  },
  signOutBtn: {
    borderRadius: RADII.full,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  signOutPressed: {
    backgroundColor: COLORS.errorContainer,
  },
  signOutText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.error,
  },
  sheetScrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  editForm: {
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  textInput: {
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
    outlineStyle: 'none',
  },
  monoInput: {
    fontFamily: FONTS.mono,
  },
  primaryBtn: {
    marginTop: 6,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  primaryBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  sheetList: {
    gap: 12,
  },
  activeHistoryCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.primaryContainerSoft,
    padding: 14,
    gap: 8,
  },
  historyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  activeHistoryId: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onPrimaryContainer,
    fontVariant: ['tabular-nums'],
  },
  historyPrice: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  activeHistoryItems: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurface,
  },
  trackPillBtn: {
    alignSelf: 'flex-start',
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  trackPillText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  pastCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 14,
    gap: 8,
    ...SHADOWS.sm,
  },
  pastId: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  pastItems: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  pastFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 2,
  },
  pastStore: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  reorderPillBtn: {
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  reorderPillText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onPrimaryContainer,
  },
  voucherCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineSoft,
    padding: 14,
    gap: 6,
    ...SHADOWS.sm,
  },
  voucherCardApplied: {
    backgroundColor: COLORS.primaryContainerSoft,
    borderColor: COLORS.primary,
  },
  voucherCode: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.tertiary,
  },
  voucherExpiry: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  voucherTitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  voucherDesc: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  voucherBtn: {
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  voucherBtnFilled: {
    backgroundColor: COLORS.primary,
  },
  voucherBtnOutline: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  voucherBtnText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
  },
  voucherBtnTextFilled: {
    color: COLORS.onPrimary,
  },
  voucherBtnTextOutline: {
    color: COLORS.onSurface,
  },
  signoutSheetBody: {
    gap: 16,
  },
  signoutDesc: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.onSurfaceVariant,
  },
  signoutRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  dangerBtn: {
    flex: 1,
    borderRadius: RADII.full,
    backgroundColor: COLORS.error,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onError,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  pressedSoft: {
    opacity: 0.8,
  },
});
