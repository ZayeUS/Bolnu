import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { TAP_SPRING } from '@/components/motion/springs';
import { pathArt } from '@/content/path-art';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { RiseIn } from '@/components/motion/rise-in';
import { Fonts, palette } from '@/constants/theme';
import { touch } from '@/lib/touch';
import type { LearningConcept } from '@/types/path';

const CARD_WIDTH = 176;

type ConceptShelfProps = {
  concepts: LearningConcept[];
  onOpen: (concept: LearningConcept) => void;
};

function isFinished(concept: LearningConcept) {
  return !concept.comingSoon && concept.lessonCount > 0 && concept.completedCount >= concept.lessonCount;
}

export function ConceptShelf({ concepts, onOpen }: ConceptShelfProps) {
  const waiting = concepts.filter((concept) => !isFinished(concept));
  const finished = concepts.filter(isFinished);
  const inviteSlug = waiting.find((concept) => !concept.comingSoon)?.slug;

  return (
    <View style={styles.wrap}>
      <RiseIn>
        <Text style={styles.kicker}>Learn</Text>
        <Text style={styles.title}>What should we learn?</Text>
        <Text style={styles.body}>Pick a path. Danfe will walk it with you.</Text>
      </RiseIn>

      <Text style={styles.section}>Video lessons</Text>
      <View style={styles.videoCard}>
        <View style={styles.play}>
          <SymbolView
            name={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
            size={22}
            tintColor="#8E8BB0"
            weight="bold"
          />
        </View>
        <View style={styles.copy}>
          <Text style={styles.cardTitle}>Watch together</Text>
          <Text style={styles.cardBody}>Songs and stories are on the way.</Text>
          <Text style={[styles.progress, styles.progressSoon]}>Coming soon</Text>
        </View>
      </View>

      <Text style={styles.section}>Interactive lessons</Text>
      {waiting.length > 0 ? (
        <ScrollView
          horizontal
          nestedScrollEnabled
          directionalLockEnabled
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}>
          {waiting.map((concept) => (
            <ConceptCard
              key={concept.slug}
              concept={concept}
              invite={concept.slug === inviteSlug}
              onOpen={onOpen}
            />
          ))}
        </ScrollView>
      ) : null}
      {finished.map((concept) => (
        <ConceptCard key={concept.slug} concept={concept} wide onOpen={onOpen} />
      ))}
    </View>
  );
}

function ConceptCard({
  concept,
  wide = false,
  invite = false,
  onOpen,
}: {
  concept: LearningConcept;
  wide?: boolean;
  invite?: boolean;
  onOpen: (concept: LearningConcept) => void;
}) {
  const reduceMotion = useReduceMotion();
  const [pressed, setPressed] = useState(false);
  const finished = isFinished(concept);
  const progress = concept.comingSoon
    ? 'Coming soon'
    : finished
      ? 'Finished'
      : `${concept.completedCount} of ${concept.lessonCount}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        finished
          ? `${concept.title}. Finished. ${concept.completedCount} of ${concept.lessonCount}`
          : invite
            ? `${concept.title}. Click me. ${progress}`
            : `${concept.title}. ${progress}`
      }
      onPress={() => {
        if (concept.comingSoon) return;
        onOpen(concept);
      }}
      onPressIn={() => {
        touch(concept.comingSoon ? 'wrong' : 'tap');
        setPressed(true);
      }}
      onPressOut={() => setPressed(false)}
      style={[
        styles.card,
        wide && styles.cardWide,
        pressed && styles.cardPressed,
        concept.comingSoon && styles.cardSoon,
        finished && styles.cardDone,
      ]}>
      {invite ? (
        <ClickInvite reduceMotion={reduceMotion} />
      ) : (
        <View>
          <Image
            source={conceptImage(concept.slug)}
            style={[styles.art, concept.comingSoon && styles.artSoon]}
            contentFit="contain"
            transition={0}
            recyclingKey={concept.slug}
          />
          {finished ? (
            <View style={styles.check}>
              <Text style={styles.checkLabel}>✓</Text>
            </View>
          ) : null}
        </View>
      )}
      <View style={wide ? styles.copy : undefined}>
        <Text style={[styles.cardTitle, !wide && styles.shelfTitle]} numberOfLines={2}>
          {concept.title}
        </Text>
        <Text style={styles.cardBody} numberOfLines={2}>
          {concept.description}
        </Text>
        <Text style={[styles.progress, concept.comingSoon && styles.progressSoon, finished && styles.progressDone]}>
          {progress}
        </Text>
      </View>
    </Pressable>
  );
}

const CLICK_LINE = 'Click me';

function ClickInvite({ reduceMotion }: { reduceMotion: boolean }) {
  const y = useSharedValue(0);
  const [count, setCount] = useState(reduceMotion ? CLICK_LINE.length : 0);

  useEffect(() => {
    if (reduceMotion) return;
    y.value = withRepeat(
      withSequence(
        withTiming(-12, { duration: 220, easing: Easing.out(Easing.quad) }),
        withSpring(0, TAP_SPRING),
        withTiming(0, { duration: 180 }),
      ),
      -1,
      false,
    );
  }, [reduceMotion, y]);

  useEffect(() => {
    if (reduceMotion) return;
    let index = 0;
    let timer: ReturnType<typeof setTimeout>;
    let alive = true;

    const step = () => {
      if (!alive) return;
      if (index < CLICK_LINE.length) {
        index += 1;
        setCount(index);
        timer = setTimeout(step, 55);
        return;
      }
      timer = setTimeout(() => {
        index = 0;
        setCount(0);
        timer = setTimeout(step, 160);
      }, 700);
    };

    timer = setTimeout(step, 120);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [reduceMotion]);

  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const typed = CLICK_LINE.slice(0, count);

  return (
    <Animated.View style={[styles.invite, motion]}>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>
          {typed || ' '}
          {count < CLICK_LINE.length ? <Text style={styles.caret}>|</Text> : null}
        </Text>
      </View>
      <View style={styles.tail} />
      <Image
        source={require('@/assets/images/danfe/standing.png')}
        style={styles.inviteBird}
        contentFit="contain"
        transition={0}
        accessibilityLabel="Danfe"
      />
    </Animated.View>
  );
}

function conceptImage(slug: string) {
  if (slug === 'numbers') return pathArt('n1');
  if (slug === 'family') return pathArt('baba');
  if (slug === 'body') return pathArt('tauko');
  if (slug === 'travel') return require('@/assets/images/danfe/standing.png');
  return pathArt('momo');
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingTop: 8,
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
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800',
    color: palette.ink,
  },
  body: {
    marginTop: 6,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 22,
    color: '#4A476E',
  },
  section: {
    marginTop: 22,
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: palette.danfe.indigo,
  },
  videoCard: {
    marginTop: 12,
    minHeight: 96,
    padding: 12,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: '#E4E3F2',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  play: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F1FA',
  },
  row: {
    paddingTop: 12,
    paddingRight: 8,
    gap: 12,
  },
  card: {
    width: CARD_WIDTH,
    minHeight: 248,
    padding: 12,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: '#F3E2C4',
  },
  cardWide: {
    width: '100%',
    minHeight: 118,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  shelfTitle: {
    marginTop: 10,
  },
  cardPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  cardSoon: {
    borderColor: '#E4E3F2',
  },
  cardDone: {
    borderColor: '#B7EBD9',
    backgroundColor: '#F3FFF9',
  },
  check: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.danfe.teal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  checkLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '800',
  },
  invite: {
    alignItems: 'center',
    marginBottom: 2,
  },
  bubble: {
    minWidth: 92,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: palette.danfe.crimson,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  bubbleText: {
    minHeight: 18,
    fontFamily: Fonts.rounded,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  caret: {
    color: palette.danfe.crimson,
  },
  inviteBird: {
    width: 72,
    height: 84,
  },
  tail: {
    width: 10,
    height: 10,
    marginTop: -6,
    marginBottom: 2,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: palette.danfe.crimson,
    transform: [{ rotate: '45deg' }],
  },
  art: {
    width: 84,
    height: 84,
  },
  artSoon: {
    opacity: 0.45,
  },
  copy: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: Fonts.rounded,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '800',
    color: palette.ink,
  },
  cardBody: {
    marginTop: 2,
    fontFamily: Fonts.rounded,
    fontSize: 14,
    lineHeight: 18,
    color: '#4A476E',
  },
  progress: {
    marginTop: 6,
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    color: palette.danfe.teal,
  },
  progressSoon: {
    color: '#8E8BB0',
  },
  progressDone: {
    color: '#0E9F6E',
  },
});
