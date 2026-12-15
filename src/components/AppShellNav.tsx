import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { ScreenId } from '../types';
import { Icon } from './Icon';

interface AppShellNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_TABS: Array<{
  id: Exclude<ScreenId, 'address-picker' | 'login'>;
  label: string;
  icon: string;
}> = [
  { id: 'home', label: 'Trang chủ', icon: 'home' },
  { id: 'store-map', label: 'Cửa hàng', icon: 'storefront' },
  { id: 'order-tracking', label: 'Đơn hàng', icon: 'local_shipping' },
  { id: 'support-chat', label: 'Hỗ trợ', icon: 'support_agent' },
  { id: 'profile', label: 'Tài khoản', icon: 'person' },
];

export const AppShellNav: React.FC<AppShellNavProps> = ({
  activeScreen,
  onNavigate,
}) => {
  if (activeScreen === 'address-picker' || activeScreen === 'login') {
    return null;
  }

  return (
    <View style={styles.navBar}>
      {NAV_TABS.map((tab) => {
        const isActive = activeScreen === tab.id;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onNavigate(tab.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => [
              styles.tabItem,
              pressed && styles.tabPressed,
            ]}
          >
            <View
              style={[
                styles.iconPill,
                isActive && styles.iconPillActive,
              ]}
            >
              <Icon
                name={tab.icon}
                filled={isActive}
                size={20}
                color={
                  isActive
                    ? COLORS.onPrimaryContainer
                    : COLORS.onSurfaceVariant
                }
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                isActive && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineSoft,
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 10,
    zIndex: 30,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 48,
  },
  tabPressed: {
    transform: [{ scale: 0.94 }],
  },
  iconPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: COLORS.primaryContainer,
  },
  tabLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
