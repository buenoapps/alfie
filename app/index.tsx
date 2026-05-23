import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Alfie } from '@/components/alfie';
import { LanguageToggle } from '@/components/language-toggle';
import { LevelCard } from '@/components/level-card';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Palette, useTheme } from '@/constants/theme';
import { useLanguage } from '@/contexts/language';

export default function Home() {
  const router = useRouter();
  const { t } = useLanguage();
  const theme = useTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.screen }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings')}
            onPress={() => {
              if (process.env.EXPO_OS === 'ios') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              router.push('/settings');
            }}
            style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
          >
            <IconSymbol name="gearshape.fill" size={24} color={Palette.ink} />
          </Pressable>
          <LanguageToggle />
        </View>

        <View style={styles.header}>
          <Alfie size={180} letter="A" />
          <ThemedText type="title" style={[styles.greeting, { color: theme.text }]}>
            {t('greeting')}
          </ThemedText>
          <ThemedText style={[styles.subgreeting, { color: theme.textSoft }]}>
            {t('pickLevel')}
          </ThemedText>
        </View>

        <View style={styles.levels}>
          <LevelCard
            emoji="🔤"
            title={t('levelLetters')}
            subtitle={t('levelLettersSubtitle')}
            background="#FFE9A8"
            border={Palette.honey}
            onPress={() => router.push('/alphabet')}
          />
          <LevelCard
            emoji="📖"
            title={t('levelWords')}
            subtitle={t('levelWordsSubtitle')}
            background="#FFD6E5"
            border={Palette.blossom}
            onPress={() => router.push('/words')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 48,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.white,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: Palette.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconButtonPressed: {
    transform: [{ scale: 0.94 }],
  },
  header: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 24,
  },
  greeting: {
    marginTop: 8,
    textAlign: 'center',
  },
  subgreeting: {
    marginTop: 4,
    textAlign: 'center',
  },
  levels: {
    gap: 16,
  },
});
