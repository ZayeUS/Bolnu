import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Danfe } from '@/components/mascot/danfe';
import { RiseIn } from '@/components/motion/rise-in';
import { medalArt, pathArt } from '@/content/path-art';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { Fonts, palette } from '@/constants/theme';
import { touch } from '@/lib/touch';
import type { LearningMedal, LearningSticker } from '@/types/path';

const HATS = [
  { id: 'topi', label: 'Dhaka topi', locked: false },
  { id: 'festival', label: 'Festival', locked: true },
  { id: 'cloud', label: 'Cloud cap', locked: true },
];

type AviaryProps = {
  displayName: string | null;
  stickers: LearningSticker[];
  medals: LearningMedal[];
};

export function Aviary({ displayName, stickers, medals }: AviaryProps) {
  const reduceMotion = useReduceMotion();
  const [mood, setMood] = useState<'idle' | 'hop'>('idle');
  const hopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unlocked = stickers.filter((sticker) => sticker.unlocked);
  const earnedMedals = medals.filter((medal) => medal.earned);

  useEffect(
    () => () => {
      if (hopTimer.current) clearTimeout(hopTimer.current);
    },
    [],
  );

  function boop() {
    touch('tap');
    if (reduceMotion) return;
    setMood('hop');
    if (hopTimer.current) clearTimeout(hopTimer.current);
    hopTimer.current = setTimeout(() => setMood('idle'), 460);
  }

  const name = displayName ? `${displayName}'s Danfe` : 'Danfe';

  return (
    <View style={styles.wrap}>
      <RiseIn>
        <Text style={styles.kicker}>Aviary</Text>
        <Text style={styles.title}>{name}</Text>
      </RiseIn>
      <Pressable accessibilityRole="button" accessibilityLabel="Tap Danfe" onPress={boop} style={styles.stage}>
        <Danfe mood={mood} width={150} height={184} reduceMotion={reduceMotion} />
      </Pressable>
      <Text style={styles.body}>Tap Danfe. The Dhaka topi stays on for the walk.</Text>
      <View style={styles.hats}>
        {HATS.map((hat) => (
          <HatChip key={hat.id} label={hat.locked ? 'Soon' : hat.label} locked={hat.locked} />
        ))}
      </View>
      <Text style={styles.section}>Medals</Text>
      {earnedMedals.length === 0 ? (
        <Text style={styles.empty}>A medal is waiting in the last chest of each unit.</Text>
      ) : (
        <View style={styles.row}>
          {earnedMedals.map((medal) => (
            <View key={medal.slug} style={styles.medalCard}>
              <Image
                source={medalArt(medal.art)}
                style={styles.medal}
                contentFit="contain"
                transition={0}
                recyclingKey={medal.art}
                accessibilityLabel={medal.title}
              />
              <Text style={styles.medalLabel}>{medal.title}</Text>
            </View>
          ))}
        </View>
      )}
      <Text style={styles.section}>Stickers with Danfe</Text>
      {unlocked.length === 0 ? (
        <Text style={styles.empty}>Finish a lesson and a sticker will sit here.</Text>
      ) : (
        <View style={styles.row}>
          {unlocked.map((sticker) => (
            <Image
              key={sticker.id}
              source={pathArt(sticker.art)}
              style={styles.sticker}
              contentFit="contain"
              transition={0}
              recyclingKey={sticker.art}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function HatChip({ label, locked }: { label: string; locked: boolean }) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPressIn={() => {
        setPressed(true);
        touch(locked ? 'wrong' : 'tap');
      }}
      onPressOut={() => setPressed(false)}
      style={[styles.hat, locked && styles.hatLocked, pressed && styles.hatPressed]}>
      <Text style={[styles.hatLabel, locked && styles.hatLabelLocked]}>{label}</Text>
    </Pressable>
  );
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
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    color: palette.ink,
  },
  stage: {
    marginTop: 18,
    height: 240,
    borderRadius: 32,
    backgroundColor: '#FFF6E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    marginTop: 14,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 22,
    color: '#4A476E',
  },
  hats: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  hat: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: palette.danfe.crimson,
  },
  hatLocked: {
    backgroundColor: '#EEEDF5',
  },
  hatPressed: {
    transform: [{ translateY: 2 }],
    opacity: 0.86,
  },
  hatLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  hatLabelLocked: {
    color: '#8E8BB0',
  },
  section: {
    marginTop: 22,
    fontFamily: Fonts.rounded,
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
  },
  empty: {
    marginTop: 6,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    lineHeight: 20,
    color: '#6E6A92',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  sticker: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  medalCard: {
    alignItems: 'center',
    width: 108,
  },
  medal: {
    width: 96,
    height: 96,
  },
  medalLabel: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '800',
    color: palette.ink,
    textAlign: 'center',
  },
});
