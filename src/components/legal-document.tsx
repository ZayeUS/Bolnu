import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts, palette } from '@/constants/theme';
import { touch } from '@/lib/touch';
import type { LegalSection } from '@/constants/legal';

const MUTED = '#8A8A8A';

type LegalDocumentProps = {
  title: string;
  updated: string;
  sections: LegalSection[];
};

export function LegalDocument({ title, updated, sections }: LegalDocumentProps) {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          onPressIn={() => touch('tap')}
          style={styles.backButton}>
          <SymbolView
            name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
            size={22}
            tintColor={palette.ink}
            weight="semibold"
          />
        </Pressable>
        <Text style={styles.title}>{title}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.updated}>Last updated {updated}</Text>
        {sections.map((section) => (
          <View key={section.heading} style={styles.section}>
            <Text style={styles.heading}>{section.heading}</Text>
            <Text style={styles.body}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    minHeight: 56,
    justifyContent: 'center',
    paddingHorizontal: 56,
    paddingVertical: 8,
  },
  backButton: {
    position: 'absolute',
    left: 8,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    fontFamily: Fonts.rounded,
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  updated: {
    fontFamily: Fonts.rounded,
    fontSize: 13,
    color: MUTED,
    marginBottom: 8,
  },
  section: {
    marginTop: 22,
  },
  heading: {
    fontFamily: Fonts.rounded,
    fontSize: 20,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: 8,
  },
  body: {
    fontFamily: Fonts.rounded,
    fontSize: 16,
    lineHeight: 24,
    color: '#3F3C6B',
  },
});
