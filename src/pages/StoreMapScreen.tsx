import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { DISHES, formatVND, STORES } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { Dish, ScreenId, StoreBranch } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { UrbanMapCanvas } from '../components/UrbanMapCanvas';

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
  const [previewStoreId, setPreviewStoreId] = useState<StoreBranch['id']>(
    selectedStore.id,
  );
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

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Top Half: Interactive Map */}
      <View style={styles.mapContainer}>
        <UrbanMapCanvas
          variant="store"
          showStoreDirection={showDirections}
          storeTargetPct={{
            x: activePreviewStore.pinCoords.xPct,
            y: activePreviewStore.pinCoords.yPct,
          }}
        />

        {/* Floating Search & Filter Controls */}
        <View style={styles.mapOverlayTop}>
          <View style={styles.searchBar}>
            <Icon name="search" size={18} color={COLORS.primary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Tìm chi nhánh hoặc món gần bạn..."
              placeholderTextColor={COLORS.onSurfaceVariant}
              style={styles.searchInput}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterChipsRow}
          >
            <Pressable
              onPress={() => setSortNearest((v) => !v)}
              style={[styles.filterChip, sortNearest && styles.filterChipActive]}
            >
              <Icon
                name="near_me"
                size={14}
                color={sortNearest ? COLORS.onPrimary : COLORS.onSurface}
              />
              <Text
                style={[
                  styles.filterChipText,
                  sortNearest && styles.filterChipTextActive,
                ]}
              >
                Gần tôi nhất
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setOnlyOpen((v) => !v)}
              style={[styles.filterChip, onlyOpen && styles.filterChipActive]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  onlyOpen && styles.filterChipTextActive,
                ]}
              >
                Đang mở cửa
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setOnlySeating((v) => !v)}
              style={[styles.filterChip, onlySeating && styles.filterChipActive]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  onlySeating && styles.filterChipTextActive,
                ]}
              >
                Có chỗ ngồi
              </Text>
            </Pressable>
          </ScrollView>
        </View>

        {/* User Current Location Marker */}
        <View
          pointerEvents="none"
          style={[
            styles.userDotHalo,
            gpsFocused && { transform: [{ scale: 1.25 }] },
          ]}
        >
          <View style={styles.userDotCore} />
        </View>

        {/* Store Pins */}
        {visibleStores.map((store) => {
          const isActive = store.id === activePreviewStore.id;
          return (
            <Pressable
              key={store.id}
              onPress={() => setPreviewStoreId(store.id)}
              style={[
                styles.storePinWrap,
                {
                  left: `${store.pinCoords.xPct}%`,
                  top: `${store.pinCoords.yPct}%`,
                  zIndex: isActive ? 20 : 10,
                  transform: [
                    { translateX: -36 },
                    { translateY: -18 },
                    { scale: isActive ? 1.08 : 1 },
                  ],
                },
              ]}
            >
              <View
                style={[
                  styles.storePinPill,
                  isActive ? styles.storePinPillActive : styles.storePinPillIdle,
                ]}
              >
                <Icon
                  name="restaurant"
                  filled
                  size={14}
                  color={isActive ? COLORS.onPrimary : COLORS.primary}
                />
                <Text
                  style={[
                    styles.storePinText,
                    isActive && styles.storePinTextActive,
                  ]}
                >
                  {store.distanceLabel}
                </Text>
              </View>
              <View
                style={[
                  styles.storePinArrow,
                  isActive
                    ? styles.storePinArrowActive
                    : styles.storePinArrowIdle,
                ]}
              />
            </Pressable>
          );
        })}

        {/* Google Maps Badge + GPS Locate */}
        <View style={styles.mapBadge}>
          <Text style={styles.mapBadgeText}>Google Maps</Text>
        </View>

        <Pressable
          onPress={() => {
            setGpsFocused(true);
            setTimeout(() => setGpsFocused(false), 900);
          }}
          accessibilityLabel="Định vị vị trí hiện tại"
          style={({ pressed }) => [styles.gpsBtn, pressed && styles.pressed]}
        >
          <Icon name="my_location" size={18} color={COLORS.primary} />
        </Pressable>
      </View>

      {/* Bottom Sheet Details */}
      <View style={styles.sheet}>
        <View style={styles.handle} />

        {/* Selected Store Card */}
        <View style={styles.storeCard}>
          <View style={styles.storeCardTop}>
            <SafeImage
              uri={activePreviewStore.image}
              alt={activePreviewStore.name}
              fallbackType="store"
              style={styles.storeImg}
            />
            <View style={styles.storeInfoCol}>
              <View style={styles.storeMetaRow}>
                <View style={styles.openPill}>
                  <Text style={styles.openPillText}>Đang mở cửa</Text>
                </View>
                <Text style={styles.storeDistText}>
                  {activePreviewStore.distanceLabel} •{' '}
                  {activePreviewStore.etaLabel}
                </Text>
              </View>
              <Text style={styles.storeName}>{activePreviewStore.name}</Text>
              <Text style={styles.storeAddress}>
                {activePreviewStore.address}
              </Text>
            </View>
          </View>

          {showDirections ? (
            <View style={styles.directionBanner}>
              <View style={styles.directionLeft}>
                <Icon name="two_wheeler" size={16} color={COLORS.primary} />
                <Text numberOfLines={1} style={styles.directionText}>
                  Đ. Nguyễn Đình Chiểu → Đ. Võ Văn Tần ({activePreviewStore.distanceLabel})
                </Text>
              </View>
              <Text style={styles.directionEta}>~4 phút</Text>
            </View>
          ) : null}

          <View style={styles.storeActionsRow}>
            <Pressable
              onPress={() => setShowDirections((v) => !v)}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Icon
                name="directions"
                size={16}
                color={COLORS.onSecondaryContainer}
              />
              <Text style={styles.secondaryBtnText}>
                {showDirections ? 'Ẩn đường đi' : 'Chỉ đường'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onSelectStore(activePreviewStore);
                onNavigate('home');
              }}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Icon name="check_circle" size={16} color={COLORS.onPrimary} />
              <Text style={styles.primaryBtnText}>Chọn bếp này</Text>
            </Pressable>
          </View>
        </View>

        {/* Quick Branch Switcher */}
        {visibleStores.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.branchChips}
          >
            {visibleStores.map((st) => {
              const active = st.id === activePreviewStore.id;
              return (
                <Pressable
                  key={st.id}
                  onPress={() => setPreviewStoreId(st.id)}
                  style={[
                    styles.branchChip,
                    active && styles.branchChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.branchChipText,
                      active && styles.branchChipTextActive,
                    ]}
                  >
                    {st.shortName} ({st.distanceLabel})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {/* Dishes Available at Branch */}
        <View style={styles.dishesSection}>
          <View style={styles.dishesHeader}>
            <Text style={styles.dishesHeadline}>Món sẵn sàng giao tại bếp</Text>
            <Text style={styles.dishesCount}>
              Còn {activePreviewStore.readyCount} món
            </Text>
          </View>

          <View style={styles.dishesList}>
            {availableDishes.map((dish) => (
              <View key={dish.id} style={styles.dishCard}>
                <SafeImage
                  uri={dish.image}
                  alt={dish.name}
                  style={styles.dishThumb}
                  fallbackLabel={dish.name}
                />
                <View style={styles.dishBody}>
                  <Text numberOfLines={1} style={styles.dishTitle}>
                    {dish.name}
                  </Text>
                  <Text style={styles.dishStatus}>{dish.branchStatusNote}</Text>
                  <Text style={styles.dishPrice}>{formatVND(dish.price)}</Text>
                </View>
                <Pressable
                  onPress={() => {
                    onSelectStore(activePreviewStore);
                    onQuickAdd(dish);
                  }}
                  accessibilityLabel={`Thêm ${dish.name}`}
                  style={({ pressed }) => [
                    styles.addCircleBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Icon
                    name="add"
                    size={18}
                    color={COLORS.onPrimaryContainer}
                  />
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  mapContainer: {
    height: 330,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  mapOverlayTop: {
    padding: 16,
    gap: 10,
    zIndex: 15,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    minHeight: 42,
    ...SHADOWS.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
    paddingVertical: 9,
  },
  filterChipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
    ...SHADOWS.sm,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  filterChipTextActive: {
    color: COLORS.onPrimary,
  },
  userDotHalo: {
    position: 'absolute',
    left: '41%',
    top: '61%',
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(73, 104, 17, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -16 }, { translateY: -16 }],
  },
  userDotCore: {
    width: 16,
    height: 16,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.onPrimary,
    ...SHADOWS.sm,
  },
  storePinWrap: {
    position: 'absolute',
    alignItems: 'center',
  },
  storePinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    ...SHADOWS.md,
  },
  storePinPillActive: {
    backgroundColor: COLORS.primary,
  },
  storePinPillIdle: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  storePinText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  storePinTextActive: {
    color: COLORS.onPrimary,
  },
  storePinArrow: {
    width: 9,
    height: 9,
    marginTop: -4,
    transform: [{ rotate: '45deg' }],
  },
  storePinArrowActive: {
    backgroundColor: COLORS.primary,
  },
  storePinArrowIdle: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  mapBadge: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: RADII.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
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
    bottom: 20,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  sheet: {
    marginTop: -14,
    borderTopLeftRadius: RADII.xxl,
    borderTopRightRadius: RADII.xxl,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 14,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADII.full,
    backgroundColor: COLORS.outlineVariant,
    alignSelf: 'center',
  },
  storeCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.lg,
    padding: 14,
    gap: 12,
    ...SHADOWS.sm,
  },
  storeCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  storeImg: {
    width: 78,
    height: 78,
    borderRadius: RADII.md,
  },
  storeInfoCol: {
    flex: 1,
    gap: 4,
  },
  storeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  openPill: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  openPillText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.onPrimaryContainer,
  },
  storeDistText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  storeName: {
    fontFamily: FONTS.body,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  storeAddress: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  directionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  directionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  directionText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurface,
    flex: 1,
  },
  directionEta: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  storeActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: RADII.full,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  secondaryBtnText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSecondaryContainer,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  primaryBtnText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  branchChips: {
    flexDirection: 'row',
    gap: 8,
  },
  branchChip: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  branchChipActive: {
    backgroundColor: COLORS.primaryContainer,
  },
  branchChipText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  branchChipTextActive: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '600',
  },
  dishesSection: {
    gap: 10,
  },
  dishesHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  dishesHeadline: {
    fontFamily: FONTS.headline,
    fontSize: 20,
    lineHeight: 28,
    color: COLORS.onSurface,
  },
  dishesCount: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  dishesList: {
    gap: 10,
  },
  dishCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.lg,
    padding: 12,
    ...SHADOWS.sm,
  },
  dishThumb: {
    width: 64,
    height: 64,
    borderRadius: RADII.md,
  },
  dishBody: {
    flex: 1,
    gap: 2,
  },
  dishTitle: {
    fontFamily: FONTS.body,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  dishStatus: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  dishPrice: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  addCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
});
