import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';

import WordScreen from '@/app/word/[id]';
import { AudioProvider } from '@/contexts/audio';
import { LanguageProvider, useLanguage } from '@/contexts/language';

const mockedParams = useLocalSearchParams as unknown as jest.Mock;
const speak = Speech.speak as unknown as jest.Mock;
const stop = Speech.stop as unknown as jest.Mock;

function Wrapped({ initialLang = 'en' as 'en' | 'de' }) {
  return (
    <LanguageProvider>
      <AudioProvider>
        <SetLang lang={initialLang} />
        <WordScreen />
      </AudioProvider>
    </LanguageProvider>
  );
}

function SetLang({ lang }: { lang: 'en' | 'de' }) {
  const { setLang } = useLanguage();
  if (lang !== 'en') setLang(lang);
  return null;
}

describe('Word detail screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    speak.mockClear();
    stop.mockClear();
    const router = useRouter() as unknown as { back: jest.Mock };
    router.back.mockClear();
    mockedParams.mockReturnValue({ id: 'sun' });
  });

  it('renders the requested word and emoji', async () => {
    const { getByText } = await render(<Wrapped />);
    expect(getByText('Sun')).toBeTruthy();
    expect(getByText('☀️')).toBeTruthy();
  });

  it('speaks the word on mount in the active language', async () => {
    await render(<Wrapped />);
    expect(speak).toHaveBeenCalledWith(
      'Sun',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('replays the word when the card is tapped', async () => {
    const { getByLabelText } = await render(<Wrapped />);
    speak.mockClear();
    await fireEvent.press(getByLabelText('Hear the word'));
    expect(speak).toHaveBeenCalledWith(
      'Sun',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('replaces the page content with the next word in place', async () => {
    mockedParams.mockReturnValue({ id: 'mum' });
    const { getByLabelText, getByText, queryByText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Next word Dad'));
    expect(getByText('Dad')).toBeTruthy();
    expect(queryByText('Mum')).toBeNull();
  });

  it('replaces the page content with the previous word in place', async () => {
    mockedParams.mockReturnValue({ id: 'dad' });
    const { getByLabelText, getByText, queryByText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Previous word Mum'));
    expect(getByText('Mum')).toBeTruthy();
    expect(queryByText('Dad')).toBeNull();
  });

  it('returns home when the home button is pressed', async () => {
    const router = useRouter() as unknown as { back: jest.Mock };
    const { getByLabelText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Back'));
    expect(router.back).toHaveBeenCalled();
  });

  it('renders the German word when the language is DE', async () => {
    mockedParams.mockReturnValue({ id: 'mama' });
    const { getByText } = await render(<Wrapped initialLang="de" />);
    expect(getByText('Mama')).toBeTruthy();
  });

  it('does not speak on card tap when audio is muted', async () => {
    await AsyncStorage.setItem('alfie:audio-enabled', '0');
    const { getByLabelText } = await render(<Wrapped />);
    // Wait for the async AudioProvider hydration to land.
    await waitFor(() => expect(getByLabelText('Unmute audio')).toBeTruthy());
    speak.mockClear();
    await fireEvent.press(getByLabelText('Hear the word'));
    expect(speak).not.toHaveBeenCalled();
  });
});
