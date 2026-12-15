import React, { useState } from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, FONTS } from '../theme';
import { Icon } from './Icon';

interface SafeImageProps {
  uri: string;
  alt: string;
  style?: StyleProp<ImageStyle>;
  fallbackStyle?: StyleProp<ViewStyle>;
  fallbackType?: 'dish' | 'store' | 'avatar';
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  uri,
  alt,
  style,
  fallbackStyle,
  fallbackType = 'dish',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !uri) {
    return (
      <View
        accessibilityLabel={alt}
        style={[
          styles.fallback,
          fallbackType === 'avatar' ? styles.avatarFallback : styles.mediaFallback,
          style as StyleProp<ViewStyle>,
          fallbackStyle,
        ]}
      >
        <Icon
          name={
            fallbackType === 'avatar'
              ? 'person'
              : fallbackType === 'store'
                ? 'storefront'
                : 'restaurant'
          }
          filled
          size={fallbackType === 'avatar' ? 24 : 26}
          color={COLORS.primary}
        />
        {fallbackLabel && fallbackType !== 'avatar' ? (
          <Text numberOfLines={1} style={styles.fallbackText}>
            {fallbackLabel}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityLabel={alt}
      resizeMode="cover"
      onError={() => setFailed(true)}
      style={style}
    />
  );
};

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 6,
  },
  avatarFallback: {
    backgroundColor: COLORS.primaryContainer,
  },
  mediaFallback: {
    backgroundColor: COLORS.surfaceContainerLow,
  },
  fallbackText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
    textAlign: 'center',
  },
});
