import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatVND } from '../data/bepNhaMocData';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { Dish, DishOption } from '../types';
import { BottomSheet } from './BottomSheet';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

interface DishDetailModalProps {
  dish: Dish | null;
  onClose: () => void;
  onAddConfigured: (
    dish: Dish,
    extras: DishOption[],
    note: string,
    quantity: number,
  ) => void;
}

export const DishDetailModal: React.FC<DishDetailModalProps> = ({
  dish,
  onClose,
  onAddConfigured,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (dish) {
      setSelectedIds([]);
      setNote('');
      setQuantity(1);
    }
  }, [dish?.id]);

  if (!dish) return null;

  const toggleExtra = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedExtras = dish.extras.filter((ex) => selectedIds.includes(ex.id));
  const unitPrice =
    dish.price + selectedExtras.reduce((sum, ex) => sum + ex.price, 0);
  const totalPrice = unitPrice * quantity;

  return (
    <BottomSheet visible={Boolean(dish)} onClose={onClose}>
      <View style={styles.heroWrap}>
        <SafeImage
          uri={dish.image}
          alt={dish.name}
          style={styles.heroImg}
          fallbackLabel={dish.name}
        />
        <Pressable
          onPress={onClose}
          accessibilityLabel="Đóng chi tiết món"
          style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
        >
          <Icon name="close" size={20} color={COLORS.onSurface} />
        </Pressable>
        {dish.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{dish.badge}</Text>
          </View>
        ) : null}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
      >
        <View style={styles.titleRow}>
          <View style={styles.titleLeft}>
            <Text style={styles.dishName}>{dish.name}</Text>
            <Text style={styles.dishDesc}>{dish.shortDesc}</Text>
          </View>
          <View style={styles.ratingPill}>
            <Icon name="star" filled size={14} color={COLORS.warning} />
            <Text style={styles.ratingText}>{dish.rating}</Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaNote}>{dish.branchStatusNote}</Text>
          <Text style={styles.basePrice}>{formatVND(dish.price)}</Text>
        </View>

        {dish.extras.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thêm món ăn kèm</Text>
            {dish.extras.map((extra) => {
              const checked = selectedIds.includes(extra.id);
              return (
                <Pressable
                  key={extra.id}
                  onPress={() => toggleExtra(extra.id)}
                  style={[styles.extraRow, checked && styles.extraRowActive]}
                >
                  <View style={styles.extraLeft}>
                    <Icon
                      name={checked ? 'check_box' : 'check_box_outline_blank'}
                      filled={checked}
                      size={18}
                      color={checked ? COLORS.primary : COLORS.outline}
                    />
                    <Text style={styles.extraLabel}>{extra.label}</Text>
                  </View>
                  <Text style={styles.extraPrice}>+{formatVND(extra.price)}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ghi chú cho bếp</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Ít mỡ hành, không ớt, thêm nước mắm..."
            placeholderTextColor={COLORS.onSurfaceVariant}
            style={styles.noteInput}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.qtyBox}>
          <Pressable
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
            accessibilityLabel="Giảm số lượng"
            style={({ pressed }) => [styles.qtyMinus, pressed && styles.pressed]}
          >
            <Icon name="remove" size={18} color={COLORS.onSurface} />
          </Pressable>
          <Text style={styles.qtyValue}>{quantity}</Text>
          <Pressable
            onPress={() => setQuantity((q) => q + 1)}
            accessibilityLabel="Tăng số lượng"
            style={({ pressed }) => [styles.qtyPlus, pressed && styles.pressed]}
          >
            <Icon name="add" size={18} color={COLORS.onPrimaryContainer} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            onAddConfigured(dish, selectedExtras, note.trim(), quantity);
            onClose();
          }}
          style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
        >
          <Text style={styles.addBtnText}>Thêm vào giỏ</Text>
          <Text style={styles.addBtnPrice}>{formatVND(totalPrice)}</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  heroWrap: {
    height: 190,
    width: '100%',
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 38,
    height: 38,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  badge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    borderRadius: RADII.full,
    backgroundColor: COLORS.tertiary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    ...SHADOWS.sm,
  },
  badgeText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onTertiary,
  },
  body: {
    padding: 16,
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleLeft: {
    flex: 1,
    gap: 2,
  },
  dishName: {
    fontFamily: FONTS.body,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  dishDesc: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  ratingText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurface,
    fontVariant: ['tabular-nums'],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaNote: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  basePrice: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  extraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.outlineSoft,
    borderRadius: RADII.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  extraRowActive: {
    backgroundColor: COLORS.primaryContainerSoft,
    borderColor: COLORS.primary,
  },
  extraLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  extraLabel: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
  },
  extraPrice: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  noteInput: {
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
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineSoft,
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: RADII.full,
    padding: 4,
  },
  qtyMinus: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  qtyPlus: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onSurface,
    width: 22,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.full,
    paddingHorizontal: 16,
    paddingVertical: 13,
    ...SHADOWS.md,
  },
  addBtnText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
  },
  addBtnPrice: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.onPrimary,
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
});
