import React, { useMemo, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Icon } from '../components/Icon';
import { UrbanMapCanvas } from '../components/UrbanMapCanvas';
import { SAVED_ADDRESSES, SUGGESTED_MAP_SPOTS } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { DeliveryAddress, ScreenId } from '../types';

interface AddressPickerScreenProps {
  currentAddress: DeliveryAddress;
  onConfirmAddress: (address: DeliveryAddress) => void;
  onNavigate: (screen: ScreenId) => void;
}

const MAP_STREETS = [
  {
    title: '128 Nguyễn Đình Chiểu',
    sub: 'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 850 m',
  },
  {
    title: '214 Võ Văn Tần',
    sub: 'Phường 5, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 120 m',
  },
  {
    title: '72 Pasteur',
    sub: 'Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh • Cách Bếp Hai Bà Trưng 920 m',
  },
  {
    title: '198 Hai Bà Trưng',
    sub: 'Phường Đa Kao, Quận 1, TP. Hồ Chí Minh • Cách Bếp Hai Bà Trưng 340 m',
  },
  {
    title: '86 Trương Định',
    sub: 'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 520 m',
  },
];

export const AddressPickerScreen: React.FC<AddressPickerScreenProps> = ({
  currentAddress,
  onConfirmAddress,
  onNavigate,
}) => {
  const [draftAddress, setDraftAddress] =
    useState<DeliveryAddress>(currentAddress);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mapSize, setMapSize] = useState({ width: 390, height: 290 });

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

  const handleMapLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setMapSize({ width, height });
    }
  };

  const handleMapPress = (e: GestureResponderEvent) => {
    const rawX =
      typeof e.nativeEvent.locationX === 'number'
        ? e.nativeEvent.locationX
        : e.nativeEvent.offsetX ?? mapSize.width / 2;
    const rawY =
      typeof e.nativeEvent.locationY === 'number'
        ? e.nativeEvent.locationY
        : e.nativeEvent.offsetY ?? mapSize.height / 2;

    const xPct = Math.min(
      88,
      Math.max(12, Math.round((rawX / mapSize.width) * 100)),
    );
    const yPct = Math.min(
      82,
      Math.max(24, Math.round((rawY / mapSize.height) * 100)),
    );

    const lat = (10.772 + (100 - yPct) * 0.00018).toFixed(4);
    const lng = (106.682 + xPct * 0.00016).toFixed(4);
    const idx = Math.abs(xPct + yPct) % MAP_STREETS.length;
    const picked = MAP_STREETS[idx];

    setShowSuggestions(false);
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
      fullAddress:
        'Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh • Cách Bếp Võ Văn Tần 850 m',
      driverNote: draftAddress.driverNote,
    });
    setShowSuggestions(false);
  };

  return (
    <View style={styles.root}>
      {/* Contextual Task Flow Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => onNavigate('home')}
          accessibilityLabel="Quay lại trang chủ"
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <Icon name="arrow_back" size={20} color={COLORS.onSurface} />
        </Pressable>
        <Text style={styles.headerTitle}>Chọn địa chỉ giao hàng</Text>
      </View>

      {/* Scrollable Map + Bottom Sheet Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Interactive Map Pin Picker */}
        <View style={styles.mapSection} onLayout={handleMapLayout}>
          <Pressable
            onPress={handleMapPress}
            accessibilityLabel="Chọn điểm ghim trên Google Maps"
            style={StyleSheet.absoluteFill}
          >
            <UrbanMapCanvas variant="picker" />
          </Pressable>

          {/* Floating Address Search Input */}
          <View style={styles.searchOverlay} pointerEvents="box-none">
            <View style={styles.searchBox}>
              <Icon name="search" size={18} color={COLORS.primary} />
              <TextInput
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  setShowSuggestions(true);
                }}
                placeholder="Nhập tên đường, tòa nhà, hẻm..."
                placeholderTextColor={COLORS.onSurfaceVariant}
                returnKeyType="search"
                style={styles.searchInput}
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  onPress={() => {
                    setSearchQuery('');
                    setShowSuggestions(false);
                  }}
                  accessibilityLabel="Xóa tìm kiếm"
                >
                  <Icon name="close" size={16} color={COLORS.onSurfaceVariant} />
                </Pressable>
              ) : null}
            </View>

            {showSuggestions && suggestions.length > 0 ? (
              <View style={styles.suggestionsCard}>
                {suggestions.map((spot, idx) => (
                  <Pressable
                    key={spot.id}
                    onPress={() => handlePickSpot(spot)}
                    style={({ pressed }) => [
                      styles.suggestionRow,
                      idx < suggestions.length - 1 && styles.suggestionBorder,
                      pressed && styles.suggestionPressed,
                    ]}
                  >
                    <Icon name={spot.icon} size={18} color={COLORS.primary} />
                    <View style={styles.suggestionTextCol}>
                      <Text numberOfLines={1} style={styles.suggestionTitle}>
                        {spot.label}
                      </Text>
                      <Text numberOfLines={1} style={styles.suggestionSub}>
                        {spot.shortAddress}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>

          {/* Interactive Pin Marker */}
          <View
            pointerEvents="none"
            style={[
              styles.pinAnchor,
              {
                left: `${draftAddress.mapPercent.x}%`,
                top: `${draftAddress.mapPercent.y}%`,
              },
            ]}
          >
            <View style={styles.pinLabelPill}>
              <Text style={styles.pinLabelText}>Ghim vị trí giao</Text>
            </View>
            <Icon name="location_on" size={36} color={COLORS.primary} filled />
            <View style={styles.pinShadowDot} />
          </View>

          {/* Map Badge */}
          <View pointerEvents="none" style={styles.mapBadge}>
            <Text style={styles.mapBadgeText}>Google Maps • Chạm để ghim</Text>
          </View>

          {/* GPS Recenter Button */}
          <Pressable
            onPress={handleUseGps}
            accessibilityLabel="Lấy vị trí GPS hiện tại"
            style={({ pressed }) => [styles.gpsBtn, pressed && styles.pressed]}
          >
            <Icon name="my_location" size={18} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* Bottom Sheet Details */}
        <View style={styles.sheetBody}>
          <View style={styles.sheetHandle} />

          {/* Selected Coordinates & Address Card */}
          <View style={styles.addressCard}>
            <View style={styles.addressMetaRow}>
              <Text style={styles.pinnedLabel}>Vị trí đã ghim</Text>
              <Text style={styles.coordsText}>{draftAddress.coords}</Text>
            </View>
            <Text style={styles.addressHeadline}>{draftAddress.label}</Text>
            <Text style={styles.addressFull}>{draftAddress.fullAddress}</Text>
          </View>

          {/* Delivery Note Field */}
          <View style={styles.noteField}>
            <Text style={styles.fieldLabel}>Ghi chú cho tài xế</Text>
            <TextInput
              value={draftAddress.driverNote}
              onChangeText={(text) =>
                setDraftAddress((prev) => ({ ...prev, driverNote: text }))
              }
              placeholder="Số tầng, mã cổng hoặc lời nhắn..."
              placeholderTextColor={COLORS.onSurfaceVariant}
              style={styles.noteInput}
            />
          </View>

          {/* Saved Addresses */}
          <View style={styles.savedSection}>
            <Text style={styles.savedTitle}>Địa chỉ đã lưu</Text>
            <View style={styles.savedList}>
              {SAVED_ADDRESSES.map((saved) => {
                const isSelected = draftAddress.id === saved.id;
                const isWork = saved.icon === 'work';
                return (
                  <Pressable
                    key={saved.id}
                    onPress={() => handlePickSpot(saved)}
                    style={({ pressed }) => [
                      styles.savedCard,
                      isSelected && styles.savedCardSelected,
                      pressed && styles.pressedSoft,
                    ]}
                  >
                    <View
                      style={[
                        styles.savedIconCircle,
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
                    <View style={styles.savedInfo}>
                      <Text numberOfLines={1} style={styles.savedLabel}>
                        {saved.label}
                      </Text>
                      <Text numberOfLines={1} style={styles.savedSub}>
                        {saved.shortAddress}
                      </Text>
                    </View>
                    {isSelected ? (
                      <Icon
                        name="check_circle"
                        size={20}
                        color={COLORS.primary}
                        filled
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Confirm Action Bar */}
      <View style={styles.footer}>
        <Pressable
          onPress={() => {
            onConfirmAddress(draftAddress);
            onNavigate('home');
          }}
          style={({ pressed }) => [styles.confirmBtn, pressed && styles.pressed]}
        >
          <Text style={styles.confirmBtnText}>Xác nhận vị trí này</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineSoft,
    zIndex: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.headline,
    fontSize: 20,
    lineHeight: 28,
    color: COLORS.onSurface,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  mapSection: {
    width: '100%',
    height: 290,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceVariant,
  },
  searchOverlay: {
    position: 'relative',
    zIndex: 20,
    padding: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...SHADOWS.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
    padding: 0,
    outlineStyle: 'none',
  },
  suggestionsCard: {
    marginTop: 8,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineSoft,
    overflow: 'hidden',
    ...SHADOWS.lg,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  suggestionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineSoft,
  },
  suggestionPressed: {
    backgroundColor: COLORS.surfaceContainerLow,
  },
  suggestionTextCol: {
    flex: 1,
  },
  suggestionTitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  suggestionSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  pinAnchor: {
    position: 'absolute',
    width: 136,
    marginLeft: -68,
    marginTop: -64,
    alignItems: 'center',
    zIndex: 10,
  },
  pinLabelPill: {
    backgroundColor: COLORS.inverseSurface,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 2,
    ...SHADOWS.md,
  },
  pinLabelText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.inverseOnSurface,
  },
  pinShadowDot: {
    width: 12,
    height: 5,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(33, 27, 0, 0.28)',
    marginTop: -4,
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
  gpsBtn: {
    position: 'absolute',
    right: 16,
    bottom: 20,
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    ...SHADOWS.md,
  },
  sheetBody: {
    flex: 1,
    marginTop: -16,
    borderTopLeftRadius: RADII.xxl,
    borderTopRightRadius: RADII.xxl,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: RADII.full,
    backgroundColor: COLORS.outlineVariant,
    alignSelf: 'center',
  },
  addressCard: {
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 16,
    gap: 6,
    ...SHADOWS.sm,
  },
  addressMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pinnedLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  coordsText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  addressHeadline: {
    fontFamily: FONTS.body,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  addressFull: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.onSurfaceVariant,
  },
  noteField: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  noteInput: {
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
  savedSection: {
    gap: 8,
  },
  savedTitle: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  savedList: {
    gap: 8,
  },
  savedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 14,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  savedCardSelected: {
    backgroundColor: COLORS.surfaceContainer,
    borderColor: 'rgba(73, 104, 17, 0.42)',
  },
  savedIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedInfo: {
    flex: 1,
  },
  savedLabel: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  savedSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    marginTop: 1,
  },
  footer: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineSoft,
  },
  confirmBtn: {
    width: '100%',
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  confirmBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  pressedSoft: {
    opacity: 0.9,
  },
});
