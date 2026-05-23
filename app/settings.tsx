import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LanguageToggle } from '@/components/language-toggle';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Palette, useTheme } from '@/constants/theme';
import { useAudio } from '@/contexts/audio';
import { useLanguage } from '@/contexts/language';

type ExtraConfig = {
  supportEmail?: string;
  appStoreId?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as ExtraConfig;
const SUPPORT_EMAIL = extra.supportEmail ?? 'hello@buenoapps.com';
const IOS_APP_ID = extra.appStoreId ?? '';
const ANDROID_PACKAGE =
  Constants.expoConfig?.android?.package ?? 'com.buenoapps.alfie';
const APP_NAME = Constants.expoConfig?.name ?? 'Alfie';

const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
const PLAY_STORE_MARKET_URL = `market://details?id=${ANDROID_PACKAGE}`;
const APP_STORE_URL = IOS_APP_ID
  ? `https://apps.apple.com/app/id${IOS_APP_ID}?action=write-review`
  : `https://apps.apple.com/search?term=${encodeURIComponent(APP_NAME)}`;
const APP_STORE_ITMS_URL = IOS_APP_ID
  ? `itms-apps://apps.apple.com/app/id${IOS_APP_ID}?action=write-review`
  : APP_STORE_URL;

function rateUrl(): string {
  if (Platform.OS === 'ios') return APP_STORE_ITMS_URL;
  if (Platform.OS === 'android') return PLAY_STORE_MARKET_URL;
  return Platform.OS === 'web' ? PLAY_STORE_URL : APP_STORE_URL;
}

function rateFallbackUrl(): string {
  return Platform.OS === 'android' ? PLAY_STORE_URL : APP_STORE_URL;
}

async function openUrl(url: string, fallback?: string): Promise<void> {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return;
    }
  } catch {
    // fall through to fallback
  }
  if (fallback) {
    Linking.openURL(fallback).catch(() => {});
  }
}

function mailto(address: string, subject: string): string {
  return `mailto:${address}?subject=${encodeURIComponent(subject)}`;
}

export default function SettingsScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { enabled: audioEnabled, setEnabled: setAudioEnabled } = useAudio();
  const theme = useTheme();

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const goBack = () => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.back();
  };

  const onToggleSound = (next: boolean) => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.selectionAsync();
    }
    setAudioEnabled(next);
  };

  const onRate = () => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    openUrl(rateUrl(), rateFallbackUrl());
  };

  const onFeedback = () => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    openUrl(mailto(SUPPORT_EMAIL, t('feedbackEmailSubject')));
  };

  const onContact = () => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    openUrl(mailto(SUPPORT_EMAIL, t('contactEmailSubject')));
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.screen }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            onPress={goBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
          >
            <IconSymbol name="arrow.left" size={28} color={Palette.ink} />
          </Pressable>
          <ThemedText type="subtitle" style={[styles.title, { color: theme.text }]}>
            {t('settingsTitle')}
          </ThemedText>
          <View style={styles.spacer} />
        </View>

        <SectionHeader label={t('sectionPreferences')} color={theme.textSoft} />
        <View style={styles.card}>
          <Row label={t('language')}>
            <LanguageToggle />
          </Row>
          <Divider />
          <Row label={t('sound')}>
            <Switch
              accessibilityLabel={t('sound')}
              value={audioEnabled}
              onValueChange={onToggleSound}
              trackColor={{ false: '#D7C9A8', true: Palette.honey }}
              thumbColor={Palette.white}
              ios_backgroundColor="#D7C9A8"
            />
          </Row>
        </View>

        <SectionHeader label={t('sectionSupport')} color={theme.textSoft} />
        <View style={styles.card}>
          <ActionRow
            icon="star.fill"
            iconBackground="#FFE9A8"
            iconColor={Palette.honeyDark}
            title={t('rateTheApp')}
            subtitle={t('rateTheAppSubtitle')}
            onPress={onRate}
          />
          <Divider />
          <ActionRow
            icon="bubble.left.fill"
            iconBackground="#FFD6E5"
            iconColor={Palette.blossomDark}
            title={t('sendFeedback')}
            subtitle={t('sendFeedbackSubtitle')}
            onPress={onFeedback}
          />
          <Divider />
          <ActionRow
            icon="envelope.fill"
            iconBackground={Palette.sky}
            iconColor="#1E5A8E"
            title={t('contact')}
            subtitle={t('contactSubtitle')}
            onPress={onContact}
          />
        </View>

        <SectionHeader label={t('sectionAbout')} color={theme.textSoft} />
        <View style={styles.card}>
          <Row label={t('version')}>
            <ThemedText style={styles.versionValue}>{version}</ThemedText>
          </Row>
        </View>

        <ThemedText style={[styles.footer, { color: theme.textSoft }]}>
          {t('madeBy')}
        </ThemedText>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ label, color }: { label: string; color: string }) {
  return (
    <ThemedText style={[styles.sectionHeader, { color }]}>
      {label.toUpperCase()}
    </ThemedText>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <View style={styles.rowControl}>{children}</View>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

type ActionRowProps = {
  icon: 'star.fill' | 'envelope.fill' | 'bubble.left.fill';
  iconBackground: string;
  iconColor: string;
  title: string;
  subtitle: string;
  onPress: () => void;
};

function ActionRow({
  icon,
  iconBackground,
  iconColor,
  title,
  subtitle,
  onPress,
}: ActionRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.actionRow, pressed && styles.actionRowPressed]}
    >
      <View style={[styles.actionIcon, { backgroundColor: iconBackground }]}>
        <IconSymbol name={icon} size={22} color={iconColor} />
      </View>
      <View style={styles.actionText}>
        <ThemedText style={styles.actionTitle}>{title}</ThemedText>
        <ThemedText style={styles.actionSubtitle}>{subtitle}</ThemedText>
      </View>
      <IconSymbol name="chevron.right" size={22} color={Palette.inkSoft} />
    </Pressable>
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
    paddingBottom: 16,
  },
  backButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.white,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: Palette.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  backButtonPressed: {
    transform: [{ scale: 0.94 }],
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  spacer: {
    width: 56,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  card: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: Palette.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 56,
  },
  rowLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.ink,
  },
  rowControl: {
    flexShrink: 0,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.06)',
    marginLeft: 16,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  actionRowPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.ink,
  },
  actionSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.inkSoft,
  },
  versionValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.inkSoft,
  },
  footer: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
});
