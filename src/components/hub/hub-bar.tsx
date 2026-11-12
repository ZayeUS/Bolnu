import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { SLIDE_SPRING } from '@/components/motion/springs';
import { Fonts, palette } from '@/constants/theme';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { touch } from '@/lib/touch';

export type HubTab = 'map' | 'aviary' | 'stickers';

const TABS: { id: HubTab; label: string }[] = [
  { id: 'map', label: 'Home' },
  { id: 'aviary', label: 'Aviary' },
  { id: 'stickers', label: 'Stickers' },
];

type HubBarProps = {
  tab: HubTab;
  onChange: (tab: HubTab) => void;
};

export function HubBar({ tab, onChange }: HubBarProps) {
  const reduceMotion = useReduceMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const index = Math.max(0, TABS.findIndex((item) => item.id === tab));

  return (
    <View style={styles.bar}>
      <View style={styles.track} onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}>
        {trackWidth > 0 ? (
          <SelectionPill index={index} width={trackWidth} reduceMotion={reduceMotion} />
        ) : null}
        <View style={styles.row}>
          {TABS.map((item) => (
            <HubTabButton
              key={item.id}
              item={item}
              selected={tab === item.id}
              onPress={() => onChange(item.id)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

function SelectionPill({
  index,
  width,
  reduceMotion,
}: {
  index: number;
  width: number;
  reduceMotion: boolean;
}) {
  const slot = width / TABS.length;
  const x = useSharedValue(index);

  useEffect(() => {
    x.value = reduceMotion ? index : withSpring(index, SLIDE_SPRING);
  }, [index, reduceMotion, x]);

  const pill = useAnimatedStyle(() => ({
    width: slot,
    transform: [{ translateX: slot * x.value }],
  }));

  return <Animated.View pointerEvents="none" style={[styles.pill, pill]} />;
}

function HubTabButton({
  item,
  selected,
  onPress,
}: {
  item: (typeof TABS)[number];
  selected: boolean;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={item.label}
      onPress={onPress}
      onPressIn={() => {
        touch('select');
        setPressed(true);
      }}
      onPressOut={() => setPressed(false)}
      style={[styles.tab, pressed && styles.tabPressed]}>
      {item.id === 'aviary' ? (
        <Image source={require('@/assets/images/danfe/standing.png')} style={styles.bird} contentFit="contain" />
      ) : (
        <Text style={styles.glyph}>{item.id === 'map' ? '🏠' : '🎒'}</Text>
      )}
      <Text style={[styles.label, selected && styles.labelSelected]}>{item.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    padding: 6,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F3E2C4',
    shadowColor: palette.danfe.indigo,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  track: {
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
  },
  pill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 22,
    backgroundColor: '#FFF1F2',
  },
  tab: {
    flex: 1,
    minHeight: 58,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabPressed: {
    opacity: 0.8,
  },
  glyph: {
    fontSize: 22,
  },
  bird: {
    width: 26,
    height: 32,
  },
  label: {
    fontFamily: Fonts.rounded,
    fontSize: 12,
    fontWeight: '800',
    color: '#8E8BB0',
  },
  labelSelected: {
    color: palette.danfe.crimson,
  },
});
