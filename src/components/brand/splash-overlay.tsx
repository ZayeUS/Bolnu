import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { palette } from '@/constants/theme';

const MARK = require('@/assets/images/splash-icon.png');

export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);
  const started = useRef(false);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);
  const dismiss = useCallback(() => setVisible(false), []);

  function begin() {
    if (started.current) return;
    started.current = true;
    setTimeout(dismiss, 1400);
    void SplashScreen.hideAsync()
      .catch(() => undefined)
      .finally(() => {
        void AccessibilityInfo.isReduceMotionEnabled()
          .catch(() => false)
          .then((reduceMotion) => {
            if (!reduceMotion) {
              scale.value = withTiming(1.05, { duration: 520, easing: Easing.out(Easing.cubic) });
            }
            opacity.value = withDelay(
              reduceMotion ? 0 : 180,
              withTiming(0, { duration: reduceMotion ? 160 : 420, easing: Easing.in(Easing.cubic) }, (finished) => {
                if (finished) scheduleOnRN(dismiss);
              }),
            );
          });
      });
  }

  const overlay = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const mark = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, overlay]} onLayout={begin}>
      <Animated.View style={mark}>
        <Image
          source={MARK}
          style={styles.image}
          contentFit="contain"
          accessibilityLabel="Danfe"
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.danfe.crimson,
  },
  image: {
    width: 200,
    height: 200,
  },
});
