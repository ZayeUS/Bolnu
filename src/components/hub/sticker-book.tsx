import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { pathArt } from '@/content/path-art';
import { wordAudio } from '@/content/word-audio';
import { RiseIn } from '@/components/motion/rise-in';
import { Fonts, palette } from '@/constants/theme';
import { touch } from '@/lib/touch';
import type { LearningSticker } from '@/types/path';

type StickerBookProps = {
  stickers: LearningSticker[];
};

export function StickerBook({ stickers }: StickerBookProps) {
  const found = stickers.filter((sticker) => sticker.unlocked).length;
  const player = useAudioPlayer(null);

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true });
  }, []);

  function hear(english: string) {
    const clip = wordAudio(english);
    if (!clip) return;
    player.replace(clip);
    void player.seekTo(0).then(() => {
      player.play();
    });
  }

  return (
    <View style={styles.wrap}>
      <RiseIn>
        <Text style={styles.kicker}>Sticker book</Text>
        <Text style={styles.title}>Treasures</Text>
        <Text style={styles.count}>
          {found} of {stickers.length} found
        </Text>
      </RiseIn>
      <View style={styles.grid}>
        {stickers.map((sticker, index) => (
          <RiseIn key={sticker.id} delay={index * 40} style={styles.slot}>
            <StickerCard sticker={sticker} onHear={() => hear(sticker.english)} />
          </RiseIn>
        ))}
      </View>
    </View>
  );
}

function StickerCard({ sticker, onHear }: { sticker: LearningSticker; onHear: () => void }) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sticker.unlocked ? `Hear ${sticker.english}` : `${sticker.english} is still locked`}
      onPress={() => {
        if (sticker.unlocked) onHear();
      }}
      onPressIn={() => {
        setPressed(true);
        touch(sticker.unlocked ? 'tap' : 'wrong');
      }}
      onPressOut={() => setPressed(false)}
      style={[styles.card, !sticker.unlocked && styles.cardLocked, pressed && styles.cardPressed]}>
      <Image
        source={pathArt(sticker.art)}
        style={[styles.art, !sticker.unlocked && styles.artLocked]}
        contentFit="contain"
        transition={0}
        recyclingKey={sticker.art}
      />
      {sticker.unlocked ? (
        <>
          <Text style={styles.nepali}>{sticker.nepali}</Text>
          <Text style={styles.english}>{sticker.english}</Text>
        </>
      ) : (
        <>
          <Text style={styles.lock}>🔒</Text>
          <Text style={styles.lockedLabel}>Keep walking</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 18,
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
  count: {
    marginTop: 4,
    fontFamily: Fonts.rounded,
    fontSize: 15,
    color: '#6E6A92',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  slot: {
    width: '47%',
    flexGrow: 1,
  },
  card: {
    minHeight: 176,
    padding: 12,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: '#F3E2C4',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  cardPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
  },
  cardLocked: {
    backgroundColor: '#F4F3F8',
    borderColor: '#E4E3F2',
  },
  art: {
    width: 96,
    height: 96,
  },
  artLocked: {
    opacity: 0.28,
  },
  nepali: {
    marginTop: 6,
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  english: {
    fontFamily: Fonts.rounded,
    fontSize: 13,
    color: '#6E6A92',
  },
  lock: {
    marginTop: -28,
    fontSize: 18,
  },
  lockedLabel: {
    marginTop: 2,
    fontFamily: Fonts.rounded,
    fontSize: 13,
    fontWeight: '700',
    color: '#8E8BB0',
  },
});
