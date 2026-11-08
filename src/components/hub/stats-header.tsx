import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, palette } from '@/constants/theme';
import { touch } from '@/lib/touch';

type StatsHeaderProps = {
  streak: number;
  stars: number;
};

export function StatsHeader({ streak, stars }: StatsHeaderProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <View style={styles.row}>
      <View style={styles.pill}>
        <Text style={styles.flame} accessibilityLabel="Practice streak">
          🔥
        </Text>
        <Text style={styles.streak}>{streak}</Text>
      </View>
      <View style={styles.right}>
        <View style={styles.pill}>
          <Text style={styles.star} accessibilityLabel="Stars">
            ⭐
          </Text>
          <Text style={styles.stars}>{stars}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Grown-up settings"
          onPress={() => router.push('/parents')}
          onPressIn={() => {
            touch('tap');
            setPressed(true);
          }}
          onPressOut={() => setPressed(false)}
          style={[styles.gear, pressed && styles.gearPressed]}>
          <SymbolView
            name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
            size={18}
            tintColor={palette.danfe.indigo}
            weight="semibold"
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 8,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F3E2C4',
  },
  flame: {
    fontSize: 18,
  },
  streak: {
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '800',
    color: palette.danfe.amber,
  },
  star: {
    fontSize: 18,
  },
  stars: {
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  gear: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F3E2C4',
  },
  gearPressed: {
    transform: [{ translateY: 2 }],
    opacity: 0.85,
  },
});
