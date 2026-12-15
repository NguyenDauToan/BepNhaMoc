import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADII, SHADOWS } from '../theme';
import { Icon } from './Icon';

interface BottomSheetProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
  maxHeightPct?: `${number}%`;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  title,
  subtitle,
  onClose,
  rightAction,
  children,
  maxHeightPct = '88%',
}) => {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable
        accessibilityLabel="Đóng hộp thoại"
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.sheet, { maxHeight: maxHeightPct }]}>
        {title ? (
          <View style={styles.header}>
            <View style={styles.handle} />
            <View style={styles.headerRow}>
              <View style={styles.titleBlock}>
                <Text numberOfLines={1} style={styles.title}>
                  {title}
                </Text>
                {subtitle ? (
                  <Text numberOfLines={1} style={styles.subtitle}>
                    {subtitle}
                  </Text>
                ) : null}
              </View>
              <View style={styles.headerRight}>
                {rightAction}
                <Pressable
                  onPress={onClose}
                  accessibilityLabel="Đóng"
                  style={({ pressed }) => [
                    styles.closeBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Icon name="close" size={20} color={COLORS.onSurface} />
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    backgroundColor: COLORS.backdrop,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.xxl,
    borderTopRightRadius: RADII.xxl,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineSoft,
    ...SHADOWS.lg,
  },
  header: {
    backgroundColor: COLORS.surfaceContainerLowest,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineSoft,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADII.full,
    backgroundColor: COLORS.outlineVariant,
    alignSelf: 'center',
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.headline,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.onSurface,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.onSurfaceVariant,
    marginTop: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.95 }],
  },
});
