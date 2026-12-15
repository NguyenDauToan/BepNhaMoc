import React from 'react';
import { Platform, StyleProp, StyleSheet, Text, TextStyle } from 'react-native';
import { COLORS } from '../theme';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  filled?: boolean;
  style?: StyleProp<TextStyle>;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  color = COLORS.onSurface,
  filled = false,
  style,
}) => {
  return (
    <Text
      selectable={false}
      style={[
        styles.base,
        {
          fontSize: size,
          lineHeight: size,
          width: size,
          height: size,
          color,
        },
        Platform.OS === 'web'
          ? {
              fontVariationSettings: filled
                ? "'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24"
                : "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24",
            }
          : null,
        style,
      ]}
    >
      {name}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    fontFamily: 'Material Symbols Outlined',
    textAlign: 'center',
    overflow: 'hidden',
  },
});
