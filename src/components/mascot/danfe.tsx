import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const STANDING = require('@/assets/images/danfe/standing.png');
const SPEAKING = require('@/assets/images/danfe/speaking.png');
const CHEERING = require('@/assets/images/danfe/cheering.png');

export type DanfeMood = 'idle' | 'hop' | 'cheer' | 'wrong';

type DanfeProps = {
  mood: DanfeMood;
  width: number;
  height: number;
  reduceMotion: boolean;
  speaking?: boolean;
  label?: string;
};

const SOFT = Easing.inOut(Easing.sin);

export function Danfe({ mood, width, height, reduceMotion, speaking = false, label }: DanfeProps) {
  const hopping = mood === 'hop' && !reduceMotion;
  const cheering = mood === 'cheer' && !reduceMotion;
  const y = useSharedValue(hopping ? -28 : cheering ? 16 : 0);
  const rot = useSharedValue(cheering ? -10 : 0);
  const sx = useSharedValue(hopping ? 0.92 : cheering ? 0.7 : 1);
  const sy = useSharedValue(hopping ? 1.08 : cheering ? 0.7 : 1);

  useEffect(() => {
    if (reduceMotion) {
      y.value = 0;
      rot.value = 0;
      sx.value = 1;
      sy.value = 1;
      return;
    }

    if (mood === 'hop') {
      rot.value = withTiming(0, { duration: 90 });
      y.value = withSequence(
        withTiming(-44, { duration: 150, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 300, easing: Easing.out(Easing.back(1.5)) }),
      );
      sy.value = withSequence(
        withTiming(1.12, { duration: 150, easing: Easing.out(Easing.cubic) }),
        withTiming(0.86, { duration: 110 }),
        withTiming(1, { duration: 190, easing: Easing.out(Easing.cubic) }),
      );
      sx.value = withSequence(
        withTiming(0.9, { duration: 150, easing: Easing.out(Easing.cubic) }),
        withTiming(1.12, { duration: 110 }),
        withTiming(1, { duration: 190, easing: Easing.out(Easing.cubic) }),
      );
      return;
    }

    if (mood === 'wrong') {
      y.value = withTiming(0, { duration: 80 });
      sx.value = withTiming(1, { duration: 80 });
      sy.value = withTiming(1, { duration: 80 });
      rot.value = withSequence(
        withTiming(-10, { duration: 55 }),
        withTiming(11, { duration: 60 }),
        withTiming(-7, { duration: 55 }),
        withTiming(4, { duration: 50 }),
        withTiming(0, { duration: 80, easing: Easing.out(Easing.cubic) }),
      );
      return;
    }

    if (mood === 'cheer') {
      y.value = withSequence(
        withTiming(-14, { duration: 280, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 220, easing: Easing.out(Easing.quad) }),
      );
      rot.value = withSequence(
        withTiming(7, { duration: 180 }),
        withTiming(-4, { duration: 160 }),
        withTiming(0, { duration: 180, easing: Easing.out(Easing.cubic) }),
      );
      sx.value = withSequence(
        withTiming(1.08, { duration: 340, easing: Easing.out(Easing.back(1.7)) }),
        withTiming(1, { duration: 160 }),
      );
      sy.value = withSequence(
        withTiming(1.08, { duration: 340, easing: Easing.out(Easing.back(1.7)) }),
        withTiming(1, { duration: 160 }),
      );
      return;
    }

    sx.value = withRepeat(
      withSequence(withTiming(0.985, { duration: 860, easing: SOFT }), withTiming(1, { duration: 860, easing: SOFT })),
      -1,
      false,
    );
    sy.value = withRepeat(
      withSequence(withTiming(1.03, { duration: 860, easing: SOFT }), withTiming(1, { duration: 860, easing: SOFT })),
      -1,
      false,
    );
    y.value = withRepeat(
      withSequence(withTiming(-5, { duration: 860, easing: SOFT }), withTiming(0, { duration: 860, easing: SOFT })),
      -1,
      false,
    );
    rot.value = withRepeat(
      withSequence(withTiming(2.4, { duration: 980, easing: SOFT }), withTiming(-2.4, { duration: 980, easing: SOFT })),
      -1,
      true,
    );
  }, [mood, reduceMotion, rot, sx, sy, y]);

  const motion = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${rot.value}deg` }, { scaleX: sx.value }, { scaleY: sy.value }],
  }));

  return (
    <View style={{ width, height }}>
      <Animated.View style={[styles.frame, motion]}>
        <Image
          source={mood === 'cheer' ? CHEERING : speaking ? SPEAKING : STANDING}
          style={{ width, height }}
          contentFit="contain"
          transition={0}
          accessibilityLabel={label ?? (speaking ? 'Danfe speaking' : mood === 'cheer' ? 'Danfe celebrating' : 'Danfe')}
        />
        {speaking ? <TalkWaves reduceMotion={reduceMotion} /> : null}
      </Animated.View>
    </View>
  );
}

function TalkWaves({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <View pointerEvents="none" style={styles.waves}>
      {[0, 1, 2].map((index) => (
        <TalkBar key={index} index={index} reduceMotion={reduceMotion} />
      ))}
    </View>
  );
}

function TalkBar({ index, reduceMotion }: { index: number; reduceMotion: boolean }) {
  const level = useSharedValue(reduceMotion ? 1 : 0.35);

  useEffect(() => {
    if (reduceMotion) return;
    level.value = withDelay(
      index * 90,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
          withTiming(0.3, { duration: 180, easing: Easing.in(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
  }, [index, level, reduceMotion]);

  const bar = useAnimatedStyle(() => ({
    opacity: 0.45 + level.value * 0.55,
    transform: [{ scaleY: 0.45 + level.value * 0.7 }],
  }));

  return <Animated.View style={[styles.bar, { height: 6 + index * 4 }, bar]} />;
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  waves: {
    position: 'absolute',
    right: -6,
    top: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  bar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: '#E63946',
  },
});
