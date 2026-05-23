import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useTheme } from '@/constants/theme';
import { AudioProvider } from '@/contexts/audio';
import { LanguageProvider } from '@/contexts/language';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const scheme = useColorScheme();
  const theme = useTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LanguageProvider>
          <AudioProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: theme.screen },
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="alphabet" />
              <Stack.Screen name="letter/[id]" />
              <Stack.Screen name="quiz" />
              <Stack.Screen name="words" />
              <Stack.Screen name="word/[id]" />
              <Stack.Screen name="word-quiz" />
            </Stack>
            <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          </AudioProvider>
        </LanguageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
