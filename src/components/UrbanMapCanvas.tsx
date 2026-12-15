import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../theme';

interface UrbanMapCanvasProps {
  variant: 'store' | 'picker' | 'tracking';
  showStoreDirection?: boolean;
  storeTargetPct?: { x: number; y: number };
  trackingProgress?: number;
}

export const UrbanMapCanvas: React.FC<UrbanMapCanvasProps> = ({
  variant,
  showStoreDirection = false,
  storeTargetPct = { x: 45, y: 38 },
  trackingProgress = 0.42,
}) => {
  // Compute covered route lengths for tracking variant
  const seg1Done = Math.min(1, trackingProgress / 0.2);
  const seg2Done = Math.max(0, Math.min(1, (trackingProgress - 0.2) / 0.4));
  const seg3Done = Math.max(0, Math.min(1, (trackingProgress - 0.6) / 0.2));
  const seg4Done = Math.max(0, Math.min(1, (trackingProgress - 0.8) / 0.2));

  return (
    <View pointerEvents="none" style={styles.canvas}>
      {/* Park blocks */}
      <View
        style={[
          styles.parkBlock,
          variant === 'picker'
            ? { left: '9%', top: '16%', width: '22%', height: '22%' }
            : { left: '6%', top: '22%', width: '20%', height: '18%' },
        ]}
      />
      <View
        style={[
          styles.parkBlock,
          { right: '7%', bottom: '18%', width: '23%', height: '20%' },
        ]}
      />

      {/* Canal / Water band on Store Map */}
      {variant === 'store' ? <View style={styles.waterBand} /> : null}

      {/* Horizontal Streets */}
      <View style={[styles.hStreet, { top: '24%' }]} />
      <View style={[styles.hStreet, { top: '52%' }]} />
      <View style={[styles.hStreet, { top: '76%' }]} />

      {/* Vertical Streets */}
      <View style={[styles.vStreet, { left: '28%' }]} />
      <View style={[styles.vStreet, { left: '61%' }]} />
      {variant === 'store' ? (
        <View style={[styles.vStreet, { left: '84%' }]} />
      ) : null}

      {/* Major Warm Avenues */}
      <View style={styles.diagAvenue} />
      {variant === 'store' ? <View style={styles.verticalAvenue} /> : null}

      {/* Street Labels */}
      {variant === 'store' ? (
        <>
          <Text style={[styles.streetLabel, { left: '5%', top: '31%' }]}>
            Công viên Tao Đàn
          </Text>
          <Text style={[styles.streetLabel, { left: '47%', top: '46%' }]}>
            Đ. Võ Văn Tần
          </Text>
          <Text style={[styles.streetLabel, { left: '29%', top: '70%' }]}>
            Đ. Nguyễn Đình Chiểu
          </Text>
        </>
      ) : null}

      {variant === 'picker' ? (
        <>
          <Text style={[styles.streetLabel, { left: '34%', top: '54%' }]}>
            Đ. Nguyễn Đình Chiểu
          </Text>
          <Text style={[styles.streetLabel, { left: '64%', top: '40%' }]}>
            Đ. Pasteur
          </Text>
        </>
      ) : null}

      {/* Optional Directions Line for Store Map */}
      {variant === 'store' && showStoreDirection ? (
        <>
          <View
            style={[
              styles.dirSegment,
              {
                left: '41%',
                top: '52%',
                width: 4,
                height: '10%',
              },
            ]}
          />
          <View
            style={[
              styles.dirSegment,
              {
                left: `${Math.min(41, storeTargetPct.x)}%`,
                top: '52%',
                width: `${Math.abs(storeTargetPct.x - 41)}%`,
                height: 4,
              },
            ]}
          />
          <View
            style={[
              styles.dirSegment,
              {
                left: `${storeTargetPct.x}%`,
                top: `${Math.min(52, storeTargetPct.y)}%`,
                width: 4,
                height: `${Math.abs(52 - storeTargetPct.y)}%`,
              },
            ]}
          />
        </>
      ) : null}

      {/* Live Delivery Route Polyline for Tracking */}
      {variant === 'tracking' ? (
        <>
          {/* Full route in olive primary */}
          <View
            style={[
              styles.routeFull,
              { left: '23%', top: '52%', width: '5%', height: 5 },
            ]}
          />
          <View
            style={[
              styles.routeFull,
              { left: '23%', top: '52%', width: 5, height: '8%' },
            ]}
          />
          <View
            style={[
              styles.routeFull,
              { left: '28%', top: '52%', width: '34%', height: 5 },
            ]}
          />
          <View
            style={[
              styles.routeFull,
              { left: '61%', top: '33%', width: 5, height: '20%' },
            ]}
          />
          <View
            style={[
              styles.routeFull,
              { left: '61%', top: '33%', width: '15%', height: 5 },
            ]}
          />

          {/* Covered route highlight in primaryContainer */}
          {seg1Done > 0 ? (
            <View
              style={[
                styles.routeDone,
                { left: '23%', top: '52%', width: 5, height: `${8 * seg1Done}%` },
              ]}
            />
          ) : null}
          {seg2Done > 0 ? (
            <View
              style={[
                styles.routeDone,
                {
                  left: '28%',
                  top: '52%',
                  width: `${34 * seg2Done}%`,
                  height: 5,
                },
              ]}
            />
          ) : null}
          {seg3Done > 0 ? (
            <View
              style={[
                styles.routeDone,
                {
                  left: '61%',
                  top: `${53 - 20 * seg3Done}%`,
                  width: 5,
                  height: `${20 * seg3Done}%`,
                },
              ]}
            />
          ) : null}
          {seg4Done > 0 ? (
            <View
              style={[
                styles.routeDone,
                {
                  left: '61%',
                  top: '33%',
                  width: `${15 * seg4Done}%`,
                  height: 5,
                },
              ]}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  canvas: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.mapBase,
    overflow: 'hidden',
  },
  parkBlock: {
    position: 'absolute',
    backgroundColor: COLORS.mapPark,
    borderRadius: 10,
  },
  waterBand: {
    position: 'absolute',
    left: -20,
    right: -20,
    bottom: 24,
    height: 18,
    backgroundColor: COLORS.mapWater,
    transform: [{ rotate: '-3deg' }],
  },
  hStreet: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 7,
    backgroundColor: COLORS.mapStreet,
  },
  vStreet: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 7,
    backgroundColor: COLORS.mapStreet,
  },
  diagAvenue: {
    position: 'absolute',
    left: -20,
    right: -20,
    top: '44%',
    height: 11,
    backgroundColor: COLORS.mapAvenue,
    transform: [{ rotate: '10deg' }],
  },
  verticalAvenue: {
    position: 'absolute',
    top: -10,
    bottom: -10,
    left: '41%',
    width: 10,
    backgroundColor: COLORS.mapAvenue,
    transform: [{ rotate: '-3deg' }],
  },
  streetLabel: {
    position: 'absolute',
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.mapLabel,
  },
  dirSegment: {
    position: 'absolute',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
    opacity: 0.85,
  },
  routeFull: {
    position: 'absolute',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  routeDone: {
    position: 'absolute',
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 4,
  },
});
