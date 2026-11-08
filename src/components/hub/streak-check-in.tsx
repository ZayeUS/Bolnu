import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/ui/auth-button';
import { Fonts, palette } from '@/constants/theme';

const LOGO = require('@/assets/images/logo/logo.png');
const STREAK = require('@/assets/images/streak/danfe-streak.png');

const SHOWS = [
  { x: -120, y: -160, delay: 0, color: palette.danfe.amber },
  { x: 128, y: -180, delay: 700, color: palette.danfe.crimson },
  { x: -28, y: -210, delay: 1400, color: palette.festival.yellow },
  { x: 86, y: -120, delay: 420, color: palette.danfe.teal },
  { x: -150, y: -70, delay: 1900, color: palette.festival.magenta },
] as const;

const RAYS = [0, 60, 120, 180, 240, 300] as const;

type StreakCheckInProps = {
  streak: number;
  reduceMotion: boolean;
  onCheckIn: () => Promise<number>;
  onDone: () => void;
};

export function StreakCheckIn({ streak, reduceMotion, onCheckIn, onDone }: StreakCheckInProps) {
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<'ask' | 'done'>('ask');
  const [shown, setShown] = useState(streak);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scale = useSharedValue(1);
  const bob = useSharedValue(0);
  const pop = useSharedValue(1);
  const enter = useSharedValue(reduceMotion ? 1 : 0);
  const enterY = useSharedValue(reduceMotion ? 0 : 36);

  useEffect(() => {
    if (reduceMotion) return;
    enter.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) });
    enterY.value = withTiming(0, { duration: 560, easing: Easing.out(Easing.cubic) });
  }, [enter, enterY, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    bob.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 700, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 700, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [bob, reduceMotion]);

  useEffect(() => {
    if (phase !== 'done') return;
    if (reduceMotion) {
      pop.value = 1;
      return;
    }
    pop.value = 0.72;
    pop.value = withSequence(
      withTiming(1.06, { duration: 320, easing: Easing.out(Easing.back(1.6)) }),
      withTiming(1, { duration: 160 }),
    );
    scale.value = withSequence(
      withTiming(1.22, { duration: 240, easing: Easing.out(Easing.back(1.7)) }),
      withTiming(1, { duration: 180 }),
    );
  }, [phase, pop, reduceMotion, scale]);

  const pageStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateY: enterY.value }],
  }));
  const birdStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }, { scale: pop.value }],
  }));
  const numberStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  async function checkIn() {
    if (busy || phase === 'done') return;
    setBusy(true);
    setError(null);
    try {
      const next = await onCheckIn();
      setShown(next);
      setPhase('done');
    } catch (checkError) {
      setError(checkError instanceof Error ? checkError.message : 'Could not check in');
    } finally {
      setBusy(false);
    }
  }

  const celebrating = phase === 'done';

  function close() {
    if (leaving) return;
    setLeaving(true);
    if (reduceMotion) {
      onDone();
      return;
    }
    enter.value = withTiming(0, { duration: 320, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (finished) runOnJS(onDone)();
    });
    enterY.value = withTiming(18, { duration: 320, easing: Easing.in(Easing.cubic) });
  }

  return (
    <Animated.View
      style={[styles.screen, { paddingTop: insets.top + 28, paddingBottom: Math.max(insets.bottom, 20) }, pageStyle]}>
      <Text style={styles.kicker}>Daily streak</Text>
      <Text style={styles.title}>{celebrating ? 'You checked in' : 'Check in for today'}</Text>
      <View style={styles.stage}>
        {celebrating && !reduceMotion
          ? SHOWS.map((show) => (
              <Firework key={`${show.x}-${show.y}`} x={show.x} y={show.y} color={show.color} delay={show.delay} />
            ))
          : null}
        <Animated.View style={[styles.birdWrap, birdStyle]}>
          <Image
            source={celebrating ? STREAK : LOGO}
            style={celebrating ? styles.birdFire : styles.bird}
            contentFit="contain"
            transition={0}
            accessibilityLabel={celebrating ? 'Danfe celebrating' : 'Danfe'}
          />
        </Animated.View>
      </View>
      <Animated.View style={numberStyle}>
        <Text style={styles.count} accessibilityLabel={`Streak ${shown}`}>
          {shown}
        </Text>
      </Animated.View>
      <Text style={styles.caption}>{shown === 1 ? '1 day' : `${shown} days`}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AuthButton
        label={busy ? 'SAVING' : celebrating ? 'CONTINUE' : 'CHECK IN'}
        disabled={busy || leaving}
        feedback="success"
        onPress={() => {
          if (celebrating) {
            close();
            return;
          }
          void checkIn();
        }}
        style={styles.action}
      />
    </Animated.View>
  );
}

function Firework({ x, y, color, delay }: { x: number; y: number; color: string; delay: number }) {
  const travel = useSharedValue(0);

  useEffect(() => {
    travel.value = withDelay(
      delay,
      withRepeat(
        withSequence(withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }), withTiming(0, { duration: 700 })),
        -1,
        false,
      ),
    );
  }, [delay, travel]);

  const rocket = useAnimatedStyle(() => {
    const fly = Math.min(travel.value / 0.4, 1);
    return {
      opacity: travel.value < 0.42 ? 1 : 0,
      transform: [{ translateX: x * fly }, { translateY: y * fly }],
    };
  });

  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.rocket, { backgroundColor: color }, rocket]} />
      {RAYS.map((angle) => (
        <Ray key={angle} travel={travel} angle={angle} x={x} y={y} color={color} />
      ))}
    </>
  );
}

function Ray({
  travel,
  angle,
  x,
  y,
  color,
}: {
  travel: SharedValue<number>;
  angle: number;
  x: number;
  y: number;
  color: string;
}) {
  const piece = useAnimatedStyle(() => {
    const burst = Math.max(0, (travel.value - 0.4) / 0.6);
    const radians = (angle * Math.PI) / 180;
    return {
      opacity: burst <= 0 ? 0 : 1 - burst,
      transform: [
        { translateX: x + Math.cos(radians) * 42 * burst },
        { translateY: y + Math.sin(radians) * 42 * burst },
        { scale: 1 - burst * 0.35 },
      ],
    };
  });

  return <Animated.View pointerEvents="none" style={[styles.ray, { backgroundColor: color }, piece]} />;
}

const styles = StyleSheet.create({
  screen: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 30,
    backgroundColor: '#FFF7EF',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  kicker: {
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: palette.danfe.crimson,
  },
  title: {
    marginTop: 6,
    fontFamily: Fonts.rounded,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800',
    textAlign: 'center',
    color: palette.ink,
  },
  stage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  birdWrap: {
    width: 320,
    height: 320,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bird: {
    width: 200,
    height: 250,
  },
  birdFire: {
    width: 320,
    height: 320,
  },
  count: {
    fontFamily: Fonts.rounded,
    fontSize: 64,
    lineHeight: 70,
    fontWeight: '800',
    color: palette.danfe.amber,
  },
  caption: {
    marginTop: 2,
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '700',
    color: '#4A476E',
  },
  error: {
    marginTop: 10,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    textAlign: 'center',
    color: palette.coral,
  },
  action: {
    alignSelf: 'stretch',
    marginTop: 18,
  },
  rocket: {
    position: 'absolute',
    top: '46%',
    left: '50%',
    width: 8,
    height: 8,
    marginLeft: -4,
    marginTop: -4,
    borderRadius: 4,
  },
  ray: {
    position: 'absolute',
    top: '46%',
    left: '50%',
    width: 7,
    height: 7,
    marginLeft: -3,
    marginTop: -3,
    borderRadius: 4,
  },
});
