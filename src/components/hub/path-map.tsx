import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { TAP_SPRING } from '@/components/motion/springs';
import { pathArt } from '@/content/path-art';
import { Danfe } from '@/components/mascot/danfe';
import { touch } from '@/lib/touch';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { Fonts, palette } from '@/constants/theme';
import type { LearningNode } from '@/types/path';

const NODE = 96;
const OFFSETS = [0, -76, 76, -44, 44, 0];

type PathMapProps = {
  title: string;
  description: string;
  displayName: string | null;
  nodes: LearningNode[];
  walkFromId?: number | null;
  onWalkDone?: () => void;
  onRevealBird?: (y: number) => void;
  onOpen: (node: LearningNode) => void;
  unitLabel?: string;
  onBack?: () => void;
};

const WALK_HOLD_MS = 360;
const DOT_STEP_MS = 90;

export function PathMap({
  title,
  description,
  displayName,
  nodes,
  walkFromId = null,
  onWalkDone,
  onRevealBird,
  onOpen,
  unitLabel = 'Unit 1',
  onBack,
}: PathMapProps) {
  const reduceMotion = useReduceMotion();
  const greeting = displayName ? `Namaste, ${displayName}` : 'Namaste';
  const doneRef = useRef(onWalkDone);
  const revealRef = useRef(onRevealBird);
  const bannerHeight = useRef<number | null>(null);
  const birdRow = useRef<number | null>(null);
  const rowY = useRef<Map<number, number>>(new Map());
  const followId = useRef<number | null>(null);
  const revealed = useRef(false);
  doneRef.current = onWalkDone;
  revealRef.current = onRevealBird;

  function revealBird() {
    if (revealed.current || bannerHeight.current == null || birdRow.current == null) return;
    revealed.current = true;
    const y = bannerHeight.current + birdRow.current - 16;
    if (y > 200) revealRef.current?.(y);
  }

  function followBird() {
    if (followId.current == null || bannerHeight.current == null) return;
    const row = rowY.current.get(followId.current);
    if (row == null) return;
    followId.current = null;
    revealRef.current?.(bannerHeight.current + row - 16);
  }
  const [phase, setPhase] = useState<'idle' | 'wait' | 'arrive'>('idle');
  const [backPressed, setBackPressed] = useState(false);
  const [litDots, setLitDots] = useState(3);
  const dah1 = useAudioPlayer(require('@/assets/sounds/dah-1.mp3'));
  const dah2 = useAudioPlayer(require('@/assets/sounds/dah-2.mp3'));
  const dah3 = useAudioPlayer(require('@/assets/sounds/dah-3.mp3'));

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
  }, []);

  useEffect(() => {
    if (phase !== 'wait' || litDots < 1 || litDots > 3) return;
    const voice = [dah1, dah2, dah3][litDots - 1];
    if (!voice) return;
    void voice.seekTo(0).then(() => {
      voice.play();
    });
  }, [dah1, dah2, dah3, litDots, phase]);

  useEffect(() => {
    if (walkFromId == null) {
      setPhase('idle');
      setLitDots(3);
      return;
    }

    const hold = reduceMotion ? 240 : WALK_HOLD_MS;
    const step = reduceMotion ? 70 : DOT_STEP_MS;
    setPhase('wait');
    setLitDots(0);
    const finishedIndex = nodes.findIndex((node) => node.id === walkFromId);
    const nextNode = finishedIndex >= 0 ? nodes[finishedIndex + 1] : undefined;
    const timers = [0, 1, 2].map((index) => setTimeout(() => setLitDots(index + 1), hold + index * step));
    const follow = setTimeout(() => {
      if (!nextNode) return;
      followId.current = nextNode.id;
      followBird();
    }, reduceMotion ? 40 : hold);
    const arriveAt = hold + 2 * step + (reduceMotion ? 40 : 120);
    const reveal = setTimeout(() => setPhase('arrive'), arriveAt);
    const finish = setTimeout(() => doneRef.current?.(), arriveAt + (reduceMotion ? 40 : 460));

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(follow);
      clearTimeout(reveal);
      clearTimeout(finish);
    };
  }, [reduceMotion, walkFromId]);

  return (
    <View>
      <View
        style={styles.banner}
        onLayout={(event) => {
          bannerHeight.current = event.nativeEvent.layout.height;
          revealBird();
        }}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="All lessons"
            onPress={onBack}
            onPressIn={() => {
              touch('tap');
              setBackPressed(true);
            }}
            onPressOut={() => setBackPressed(false)}
            style={[styles.back, backPressed && styles.backPressed]}>
            <Text style={styles.backChevron}>‹</Text>
            <Text style={styles.backLabel}>All lessons</Text>
          </Pressable>
        ) : null}
        <Text style={styles.kicker}>{unitLabel}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <Text style={styles.greeting}>{greeting}</Text>
      </View>
      <View style={styles.trail}>
        {nodes.map((node, index) => {
          const previous = index > 0 ? nodes[index - 1] : null;
          const walkingHere = previous?.id === walkFromId;
          return (
            <View
              key={node.id}
              onLayout={(event) => {
                rowY.current.set(node.id, event.nativeEvent.layout.y);
                if (followId.current === node.id) followBird();
                if (node.status !== 'active') return;
                birdRow.current = event.nativeEvent.layout.y;
                revealBird();
              }}>
              {previous ? (
                <TrailDots
                  from={OFFSETS[(index - 1) % OFFSETS.length] ?? 0}
                  to={OFFSETS[index % OFFSETS.length] ?? 0}
                  filled={previous.status === 'completed' && !walkingHere}
                  lighting={walkingHere && phase !== 'idle' ? litDots : 0}
                />
              ) : null}
              <View style={{ transform: [{ translateX: OFFSETS[index % OFFSETS.length] ?? 0 }] }}>
                <TrailNode
                  node={node}
                  reduceMotion={reduceMotion}
                  showBird={walkFromId == null || phase === 'arrive'}
                  arriving={phase === 'arrive' && node.status === 'active'}
                  onOpen={onOpen}
                />
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function TrailDots({ from, to, filled, lighting }: { from: number; to: number; filled: boolean; lighting: number }) {
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((step) => {
        const t = (step + 1) / 4;
        return (
          <PathDot
            key={step}
            lit={filled || step < lighting}
            top={6 + step * 16}
            shift={from + (to - from) * t}
          />
        );
      })}
    </View>
  );
}

function PathDot({ lit, top, shift }: { lit: boolean; top: number; shift: number }) {
  const scale = useSharedValue(lit ? 1 : 0.7);

  useEffect(() => {
    scale.value = lit ? withSpring(1, TAP_SPRING) : 0.7;
  }, [lit, scale]);

  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={[styles.dotSlot, { top, transform: [{ translateX: shift }] }]}>
      <Animated.View style={[styles.dot, lit && styles.dotLit, animated]} />
    </View>
  );
}

function TrailNode({
  node,
  reduceMotion,
  showBird,
  arriving,
  onOpen,
}: {
  node: LearningNode;
  reduceMotion: boolean;
  showBird: boolean;
  arriving: boolean;
  onOpen: (node: LearningNode) => void;
}) {
  const [pressed, setPressed] = useState(false);
  const active = node.status === 'active';
  const locked = node.status === 'locked';
  const completed = node.status === 'completed';
  const ring = active ? palette.danfe.crimson : completed ? palette.danfe.teal : '#C9C7DE';

  const medal = (
    <View style={styles.medal}>
      {active ? (
        <Breathing reduceMotion={reduceMotion}>
          <NodeCircle node={node} ring={ring} muted={locked} pressed={pressed} />
        </Breathing>
      ) : (
        <NodeCircle node={node} ring={ring} muted={locked} pressed={pressed} />
      )}
      {locked ? (
        <View style={styles.lock}>
          <Text style={styles.lockIcon}>🔒</Text>
        </View>
      ) : null}
    </View>
  );

  const face = (
    <View style={styles.node}>
      {active ? (
        showBird ? (
          <View style={styles.mascot}>
            {arriving && !reduceMotion
              ? BURST.map((piece) => (
                  <BurstPiece
                    key={`${piece.x}-${piece.y}`}
                    x={piece.x}
                    y={piece.y}
                    color={piece.color}
                    delay={piece.delay}
                  />
                ))
              : null}
            <Danfe
              mood={arriving ? 'hop' : 'idle'}
              width={78}
              height={96}
              reduceMotion={reduceMotion}
            />
          </View>
        ) : (
          <View style={styles.mascotGap} />
        )
      ) : null}
      {medal}
      <Text style={[styles.label, locked && styles.labelLocked, active && styles.labelActive]}>
        {node.title}
      </Text>
      {completed && node.nodeType === 'standard' && node.stars > 0 ? <Stars count={node.stars} /> : null}
      {completed && node.prize === 'medal' ? <Text style={styles.opened}>Medal</Text> : null}
      {completed && node.nodeType === 'chest' && node.prize !== 'medal' ? (
        <Text style={styles.opened}>Opened</Text>
      ) : null}
    </View>
  );

  if (locked) return face;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={completed ? `Practice ${node.title} again` : `Start ${node.title}`}
      onPress={() => onOpen(node)}
      onPressIn={() => {
        touch('tap');
        setPressed(true);
      }}
      onPressOut={() => setPressed(false)}>
      {face}
    </Pressable>
  );
}

const BURST = [
  { x: -34, y: -20, color: palette.danfe.amber, delay: 0 },
  { x: 32, y: -24, color: palette.danfe.crimson, delay: 30 },
  { x: -18, y: -36, color: palette.danfe.teal, delay: 50 },
  { x: 16, y: -38, color: palette.festival.yellow, delay: 20 },
  { x: -40, y: 6, color: palette.festival.magenta, delay: 70 },
  { x: 38, y: 4, color: palette.danfe.amber, delay: 60 },
  { x: 0, y: -44, color: palette.danfe.crimson, delay: 40 },
] as const;

function BurstPiece({ x, y, color, delay }: { x: number; y: number; color: string; delay: number }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration: 560, easing: Easing.out(Easing.quad) }));
  }, [delay, progress]);

  const piece = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: x * progress.value },
      { translateY: y * progress.value },
      { rotate: `${progress.value * 140}deg` },
      { scale: 1 - progress.value * 0.35 },
    ],
  }));

  return <Animated.View pointerEvents="none" style={[styles.burst, { backgroundColor: color }, piece]} />;
}

function NodeCircle({
  node,
  ring,
  muted,
  pressed,
}: {
  node: LearningNode;
  ring: string;
  muted: boolean;
  pressed: boolean;
}) {
  const digit = /^n\d+$/.test(node.art);
  const drawing = /^(tauko|aakha|kaan|naak|mukh|haat|khutta|body-sticker)$/.test(node.art);
  const chest = node.nodeType === 'chest';
  return (
    <View style={[styles.circle, { borderColor: ring }, muted && styles.circleLocked, pressed && styles.circlePressed]}>
      <Image
        source={pathArt(chest ? 'chest' : node.art)}
        style={[styles.art, digit && styles.digit, drawing && styles.drawing, muted && styles.artLocked]}
        contentFit={digit || drawing ? 'contain' : 'cover'}
        transition={0}
        accessibilityLabel={node.title}
      />
    </View>
  );
}

function Breathing({ children, reduceMotion }: { children: ReactNode; reduceMotion: boolean }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = 1;
      return;
    }
    scale.value = withRepeat(withTiming(1.05, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [reduceMotion, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

function Stars({ count }: { count: number }) {
  return (
    <View style={styles.stars}>
      {Array.from({ length: count }, (_, index) => (
        <Text key={index} style={styles.starOn}>
          ★
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: 12,
    minHeight: 40,
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 3,
    borderBottomColor: '#D9D6EE',
  },
  backPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 1,
  },
  backChevron: {
    fontFamily: Fonts.rounded,
    fontSize: 24,
    lineHeight: 26,
    fontWeight: '800',
    color: palette.danfe.indigo,
    marginTop: -2,
  },
  backLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 15,
    fontWeight: '800',
    color: palette.danfe.indigo,
  },
  banner: {
    marginHorizontal: 18,
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 24,
    backgroundColor: palette.danfe.indigo,
  },
  kicker: {
    fontFamily: Fonts.rounded,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: palette.danfe.amber,
  },
  title: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '800',
    color: '#FFFDF8',
  },
  description: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 14,
    lineHeight: 19,
    color: '#D5D4E8',
  },
  greeting: {
    marginTop: 10,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    fontWeight: '700',
    color: palette.festival.yellow,
  },
  trail: {
    paddingTop: 28,
    paddingBottom: 12,
  },
  dots: {
    height: 62,
    alignItems: 'center',
  },
  dotSlot: {
    position: 'absolute',
    width: 12,
    height: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F0C98A',
  },
  dotLit: {
    backgroundColor: palette.danfe.amber,
  },
  node: {
    width: 148,
    alignSelf: 'center',
    alignItems: 'center',
  },
  mascot: {
    width: 78,
    height: 96,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  burst: {
    position: 'absolute',
    top: 40,
    width: 8,
    height: 8,
    borderRadius: 3,
  },
  mascotGap: {
    height: 96,
    marginBottom: 8,
  },
  medal: {
    width: NODE,
    height: NODE,
  },
  circle: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 5,
    overflow: 'hidden',
    backgroundColor: '#FFFDF8',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: palette.danfe.indigo,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  circleLocked: {
    backgroundColor: '#EEEDF5',
    borderWidth: 3,
    shadowOpacity: 0,
  },
  circlePressed: {
    transform: [{ translateY: 2 }],
  },
  art: {
    width: 138,
    height: 138,
  },
  digit: {
    width: 68,
    height: 68,
  },
  drawing: {
    width: 74,
    height: 74,
  },
  artLocked: {
    opacity: 0.38,
  },
  lock: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIcon: {
    fontSize: 14,
  },
  label: {
    marginTop: 8,
    textAlign: 'center',
    fontFamily: Fonts.rounded,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  labelLocked: {
    color: '#8E8BB0',
  },
  labelActive: {
    color: palette.danfe.crimson,
  },
  stars: {
    flexDirection: 'row',
    marginTop: 2,
    gap: 2,
  },
  starOn: {
    fontSize: 16,
    color: palette.danfe.amber,
  },
  opened: {
    marginTop: 2,
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    color: palette.danfe.teal,
  },
});
