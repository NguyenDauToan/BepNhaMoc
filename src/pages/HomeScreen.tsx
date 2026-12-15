import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { DISHES, formatVND } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { DeliveryAddress, Dish, DishCategory, ScreenId, StoreBranch } from '../types';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';

interface HomeScreenProps {
  deliveryAddress: DeliveryAddress;
  selectedStore: StoreBranch;
  cartCount: number;
  cartTotal: number;
  onNavigate: (screen: ScreenId) => void;
  onQuickAdd: (dish: Dish) => void;
  onSelectDish: (dish: Dish) => void;
  onOpenCart: () => void;
}

const CATEGORIES: Array<{ id: DishCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'com', label: 'Cơm tấm' },
  { id: 'bun', label: 'Bún & Bánh mì' },
  { id: 'drink', label: 'Đồ uống' },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  deliveryAddress,
  selectedStore,
  cartCount,
  cartTotal,
  onNavigate,
  onQuickAdd,
  onSelectDish,
  onOpenCart,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DishCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilter = (dish: Dish) => {
    const catMatch = selectedCategory === 'all' || dish.category === selectedCategory;
    const textMatch =
      !normalizedQuery ||
      dish.name.toLowerCase().includes(normalizedQuery) ||
      dish.shortDesc.toLowerCase().includes(normalizedQuery);
    return catMatch && textMatch;
  };

  const featuredDish = DISHES.find((d) => d.featured);
  const showFeatured = featuredDish && matchesFilter(featuredDish);
  const dailyMenuDishes = DISHES.filter((d) => !d.featured && matchesFilter(d));
  const noResults = !showFeatured && dailyMenuDishes.length === 0;

  return (
    <View style={styles.screen}>
      {/* Top Header: Delivery Address + Cart + Search */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable
            onPress={() => onNavigate('address-picker')}
            style={({ pressed }) => [
              styles.addressPill,
              pressed && styles.pressed,
            ]}
          >
            <Icon name="location_on" filled size={18} color={COLORS.primary} />
            <View style={styles.addressTextCol}>
              <Text style={styles.addressLabel}>Giao đến (Google Maps)</Text>
              <Text numberOfLines={1} style={styles.addressValue}>
                {deliveryAddress.shortAddress}
              </Text>
            </View>
            <Icon name="expand_more" size={16} color={COLORS.onSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={onOpenCart}
            accessibilityLabel={`Giỏ hàng hiện có ${cartCount} món`}
            style={({ pressed }) => [styles.cartBtn, pressed && styles.pressed]}
          >
            <Icon name="shopping_bag" size={20} color={COLORS.onSurface} />
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.searchBar}>
          <Icon name="search" size={18} color={COLORS.primary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm cơm tấm, bún thịt nướng, trà tắc..."
            placeholderTextColor={COLORS.onSurfaceVariant}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {searchQuery ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityLabel="Xóa tìm kiếm"
              style={styles.clearSearchBtn}
            >
              <Icon name="close" size={18} color={COLORS.onSurfaceVariant} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Scrollable Menu Body */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.main,
          cartCount > 0 ? { paddingBottom: 88 } : { paddingBottom: 24 },
        ]}
      >
        {/* Nearest Kitchen Banner */}
        <View style={styles.kitchenBanner}>
          <View style={styles.kitchenLeft}>
            <View style={styles.kitchenIconCircle}>
              <Icon name="storefront" size={20} color={COLORS.onPrimary} />
            </View>
            <View style={styles.kitchenTextCol}>
              <Text numberOfLines={1} style={styles.kitchenTitle}>
                {selectedStore.shortName} gần bạn
              </Text>
              <Text numberOfLines={1} style={styles.kitchenSub}>
                Cách {selectedStore.distanceLabel} • Giao dự kiến{' '}
                {selectedStore.etaRangeLabel}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => onNavigate('store-map')}
            style={({ pressed }) => [
              styles.changeKitchenBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.changeKitchenText}>Đổi bếp</Text>
          </Pressable>
        </View>

        {/* Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.chip,
                  active && styles.chipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {noResults ? (
          <View style={styles.emptyCard}>
            <Icon name="search_off" size={38} color={COLORS.outline} />
            <Text style={styles.emptyTitle}>Không tìm thấy món phù hợp</Text>
            <Text style={styles.emptySub}>
              Thử tìm từ khóa khác hoặc xem lại toàn bộ thực đơn của Bếp Nhà Mộc.
            </Text>
            <Pressable
              onPress={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              style={styles.resetBtn}
            >
              <Text style={styles.resetBtnText}>Xem tất cả món</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Hero Featured Dish */}
            {showFeatured && featuredDish ? (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionHeadlineLg}>Món ngon bán chạy</Text>
                  <Text style={styles.sectionKicker}>Nấu mới mỗi giờ</Text>
                </View>

                <Pressable
                  onPress={() => onSelectDish(featuredDish)}
                  style={({ pressed }) => [
                    styles.featuredCard,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View style={styles.featuredImgWrap}>
                    <SafeImage
                      uri={featuredDish.image}
                      alt={featuredDish.name}
                      style={styles.featuredImg}
                      fallbackLabel={featuredDish.name}
                    />
                    {featuredDish.badge ? (
                      <View style={styles.featuredBadge}>
                        <Text style={styles.featuredBadgeText}>
                          {featuredDish.badge}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.featuredBody}>
                    <View style={styles.featuredTitleRow}>
                      <View style={styles.featuredTitleLeft}>
                        <Text style={styles.featuredTitle}>
                          {featuredDish.name}
                        </Text>
                        <Text style={styles.featuredDesc}>
                          {featuredDish.shortDesc}
                        </Text>
                      </View>
                      <View style={styles.ratingPill}>
                        <Icon
                          name="star"
                          filled
                          size={14}
                          color={COLORS.warning}
                        />
                        <Text style={styles.ratingText}>
                          {featuredDish.rating}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.featuredFooter}>
                      <Text style={styles.featuredPrice}>
                        {formatVND(featuredDish.price)}
                      </Text>
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation?.();
                          onQuickAdd(featuredDish);
                        }}
                        style={({ pressed }) => [
                          styles.addFeaturedBtn,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Icon name="add" size={16} color={COLORS.onPrimary} />
                        <Text style={styles.addFeaturedText}>Thêm món</Text>
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              </View>
            ) : null}

            {/* Daily Menu List */}
            {dailyMenuDishes.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionHeadlineMd}>Thực đơn hôm nay</Text>

                <View style={styles.menuList}>
                  {dailyMenuDishes.map((dish) => (
                    <Pressable
                      key={dish.id}
                      onPress={() => onSelectDish(dish)}
                      style={({ pressed }) => [
                        styles.dishCard,
                        pressed && styles.cardPressed,
                      ]}
                    >
                      <SafeImage
                        uri={dish.image}
                        alt={dish.name}
                        style={styles.dishThumb}
                        fallbackLabel={dish.name}
                      />
                      <View style={styles.dishContent}>
                        <View>
                          <Text numberOfLines={1} style={styles.dishTitle}>
                            {dish.name}
                          </Text>
                          <Text numberOfLines={2} style={styles.dishDesc}>
                            {dish.shortDesc}
                          </Text>
                        </View>
                        <View style={styles.dishFooter}>
                          <Text style={styles.dishPrice}>
                            {formatVND(dish.price)}
                          </Text>
                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation?.();
                              onQuickAdd(dish);
                            }}
                            style={({ pressed }) => [
                              styles.quickAddBtn,
                              pressed && styles.pressed,
                            ]}
                          >
                            <Icon
                              name="add"
                              size={14}
                              color={COLORS.onPrimaryContainer}
                            />
                            <Text style={styles.quickAddText}>Thêm</Text>
                          </Pressable>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      {/* Floating Cart Bar */}
      {cartCount > 0 ? (
        <View pointerEvents="box-none" style={styles.floatingCartWrap}>
          <Pressable
            onPress={onOpenCart}
            style={({ pressed }) => [
              styles.floatingCartBar,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.floatingCartLeft}>
              <Icon name="shopping_cart" size={18} color={COLORS.onPrimary} />
              <Text style={styles.floatingCartText}>
                {cartCount} món • {formatVND(cartTotal)}
              </Text>
            </View>
            <View style={styles.floatingCartRight}>
              <Text style={styles.floatingCartText}>Đặt giao ngay</Text>
              <Icon name="arrow_forward" size={16} color={COLORS.onPrimary} />
            </View>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineSoft,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  addressPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addressTextCol: {
    flex: 1,
  },
  addressLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  addressValue: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...SHADOWS.sm,
  },
  cartBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 20,
    height: 20,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.onPrimary,
    fontVariant: ['tabular-nums'],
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
    ...SHADOWS.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
    paddingVertical: 9,
  },
  clearSearchBtn: {
    padding: 4,
  },
  main: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 18,
  },
  kitchenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: COLORS.primaryContainerSoft,
    borderRadius: RADII.lg,
    padding: 12,
  },
  kitchenLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  kitchenIconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kitchenTextCol: {
    flex: 1,
    gap: 1,
  },
  kitchenTitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimaryContainer,
  },
  kitchenSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  changeKitchenBtn: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
    ...SHADOWS.sm,
  },
  changeKitchenText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 2,
  },
  chip: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.full,
    paddingHorizontal: 16,
    paddingVertical: 9,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.primaryContainer,
  },
  chipText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  chipTextActive: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.lg,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.sm,
  },
  emptyTitle: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  emptySub: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  resetBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 4,
  },
  resetBtnText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  section: {
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionHeadlineLg: {
    fontFamily: FONTS.headline,
    fontSize: 24,
    lineHeight: 32,
    color: COLORS.onSurface,
  },
  sectionHeadlineMd: {
    fontFamily: FONTS.headline,
    fontSize: 20,
    lineHeight: 28,
    color: COLORS.onSurface,
  },
  sectionKicker: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
  },
  featuredCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  featuredImgWrap: {
    height: 176,
    width: '100%',
    position: 'relative',
  },
  featuredImg: {
    width: '100%',
    height: '100%',
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.tertiary,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    ...SHADOWS.sm,
  },
  featuredBadgeText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onTertiary,
  },
  featuredBody: {
    padding: 14,
    gap: 10,
  },
  featuredTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  featuredTitleLeft: {
    flex: 1,
    gap: 2,
  },
  featuredTitle: {
    fontFamily: FONTS.body,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  featuredDesc: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.onSurfaceVariant,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ratingText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
    fontVariant: ['tabular-nums'],
  },
  featuredFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  featuredPrice: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  addFeaturedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  addFeaturedText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  menuList: {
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
    width: 80,
    height: 80,
    borderRadius: RADII.md,
  },
  dishContent: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  dishTitle: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  dishDesc: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.onSurfaceVariant,
  },
  dishFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dishPrice: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  quickAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.primaryContainer,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  quickAddText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onPrimaryContainer,
  },
  floatingCartWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    zIndex: 20,
  },
  floatingCartBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingHorizontal: 18,
    paddingVertical: 13,
    ...SHADOWS.lg,
  },
  floatingCartLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  floatingCartRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  floatingCartText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  cardPressed: {
    opacity: 0.96,
    transform: [{ scale: 0.99 }],
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
});
