import { Image } from 'expo-image';
import LottieView from 'lottie-react-native';
import { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { POP_SPRING } from '@/components/motion/springs';
import { medalArt } from '@/content/path-art';
import { Fonts, palette } from '@/constants/theme';
import { touch } from '@/lib/touch';
import type { LearningMedal } from '@/types/path';

const finale = require('@/assets/lottie/unit-finale.json');

type UnitFinaleProps = {
  medal: LearningMedal;
  reduceMotion: boolean;
};

export function UnitFinale({ medal, reduceMotion }: UnitFinaleProps) {
  const scale = useSharedValue(reduceMotion ? 1 : 0.2);
  const playLottie = !reduceMotion && Platform.OS !== 'web';

  useEffect(() => {
    touch('success');
    if (reduceMotion) return;
    scale.value = withDelay(280, withSpring(1, POP_SPRING));
  }, [reduceMotion, scale]);

  const medalStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.wrap}>
      {playLottie ? (
        <LottieView source={finale} autoPlay loop={false} style={styles.lottie} />
      ) : (
        <Image
          source={require('@/assets/images/danfe/cheering.png')}
          style={styles.bird}
          contentFit="contain"
          transition={0}
          accessibilityLabel="Danfe celebrating"
        />
      )}
      <Animated.View style={medalStyle}>
        <Image
          source={medalArt(medal.art)}
          style={styles.medal}
          contentFit="contain"
          transition={0}
          accessibilityLabel={medal.title}
        />
      </Animated.View>
      <Text style={styles.headline}>{medal.title}</Text>
      <Text style={styles.nepali}>{medal.nepali}</Text>
      <Text style={styles.phonetic}>{medal.phonetic}</Text>
      <Text style={styles.detail}>{medal.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    width: '100%',
  },
  lottie: {
    width: 320,
    height: 300,
    marginTop: -24,
  },
  bird: {
    width: 220,
    height: 220,
  },
  medal: {
    width: 148,
    height: 148,
    marginTop: -36,
  },
  headline: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800',
    color: palette.danfe.amber,
    textAlign: 'center',
  },
  nepali: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: palette.ink,
  },
  phonetic: {
    marginTop: 2,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    color: '#6E6A92',
  },
  detail: {
    marginTop: 6,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    color: '#4A476E',
  },
});
