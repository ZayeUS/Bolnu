import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, palette } from '@/constants/theme';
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
  return (
    <View style={styles.bar}>
      {TABS.map((item) => (
        <HubTabButton key={item.id} item={item} selected={tab === item.id} onPress={() => onChange(item.id)} />
      ))}
    </View>
  );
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
      style={[styles.tab, selected && styles.tabSelected, pressed && styles.tabPressed]}>
      {item.id === 'aviary' ? (
        <Image source={require('@/assets/images/logo/logo.png')} style={styles.bird} contentFit="contain" />
      ) : (
        <Text style={styles.glyph}>{item.id === 'map' ? '🏠' : '🎒'}</Text>
      )}
      <Text style={[styles.label, selected && styles.labelSelected]}>{item.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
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
  tab: {
    flex: 1,
    minHeight: 58,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabSelected: {
    backgroundColor: '#FFF1F2',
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
