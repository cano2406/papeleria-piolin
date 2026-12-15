import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function DecorativeRings() {
  return (
    <View style={styles.layer} pointerEvents="none">
      <View style={styles.ringTopRight}>
        <View style={styles.ringInnerOrange}>
          <View style={styles.ringCenterRed} />
        </View>
      </View>

      <View style={styles.ringBottomLeft}>
        <View style={styles.ringInnerOrangeLarge}>
          <View style={styles.ringCenterRedLarge} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: 0,
  },
  ringTopRight: {
    position: 'absolute',
    top: -115,
    right: -115,
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 38,
    borderColor: 'rgba(255, 90, 0, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringInnerOrange: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 28,
    borderColor: 'rgba(255, 149, 0, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringCenterRed: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 90, 0, 0.16)',
  },
  ringBottomLeft: {
    position: 'absolute',
    bottom: -135,
    left: -135,
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 48,
    borderColor: 'rgba(255, 149, 0, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringInnerOrangeLarge: {
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 32,
    borderColor: 'rgba(255, 90, 0, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringCenterRedLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 149, 0, 0.12)',
  },
});
