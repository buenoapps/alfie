import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';

import LetterScreen from '@/app/letter/[id]';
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
        <LetterScreen />
      </AudioProvider>
    </LanguageProvider>
  );
}

function SetLang({ lang }: { lang: 'en' | 'de' }) {
  const { setLang } = useLanguage();
  if (lang !== 'en') setLang(lang);
  return null;
}

describe('Letter detail screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    speak.mockClear();
    stop.mockClear();
    const router = useRouter() as unknown as { replace: jest.Mock; back: jest.Mock };
    router.replace.mockClear();
    router.back.mockClear();
    mockedParams.mockReturnValue({ id: 'B' });
  });

  it('renders the requested letter and its English example word', async () => {
    const { getByText } = await render(<Wrapped />);
    expect(getByText('B')).toBeTruthy();
    expect(getByText('b')).toBeTruthy();
    expect(getByText('Bee')).toBeTruthy();
    expect(getByText('🐝')).toBeTruthy();
  });

  it('speaks the word first on mount (emoji before letter)', async () => {
    await render(<Wrapped />);
    expect(speak).toHaveBeenCalledWith(
      'Bee',
      expect.objectContaining({ language: 'en-US' })
    );
    expect(speak.mock.calls[0][0]).toBe('Bee');
  });

  it('replays the word when the emoji + word row is tapped', async () => {
    const { getByLabelText } = await render(<Wrapped />);
    speak.mockClear();
    await fireEvent.press(getByLabelText('Hear the word'));
    expect(speak).toHaveBeenCalledWith(
      'Bee',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('replaces the page content with the next letter (no navigation)', async () => {
    const router = useRouter() as unknown as { replace: jest.Mock };
    const { getByLabelText, getByText, queryByText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Next letter C'));
    expect(router.replace).not.toHaveBeenCalled();
    expect(getByText('C')).toBeTruthy();
    expect(getByText('Cat')).toBeTruthy();
    expect(queryByText('Bee')).toBeNull();
  });

  it('replaces the page content with the previous letter (no navigation)', async () => {
    const router = useRouter() as unknown as { replace: jest.Mock };
    const { getByLabelText, getByText, queryByText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Previous letter A'));
    expect(router.replace).not.toHaveBeenCalled();
    expect(getByText('A')).toBeTruthy();
    expect(getByText('Apple')).toBeTruthy();
    expect(queryByText('Bee')).toBeNull();
  });

  it('disables the previous arrow on A', async () => {
    mockedParams.mockReturnValue({ id: 'A' });
    const { getByLabelText, getByText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('No previous letter'));
    expect(getByText('Apple')).toBeTruthy();
  });

  it('disables the next arrow on Z', async () => {
    mockedParams.mockReturnValue({ id: 'Z' });
    const { getByLabelText, getByText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('No next letter'));
    expect(getByText('Zebra')).toBeTruthy();
  });

  it('returns home when the home button is pressed', async () => {
    const router = useRouter() as unknown as { back: jest.Mock };
    const { getByLabelText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Back'));
    expect(router.back).toHaveBeenCalled();
  });

  it('toggles audio off when the speaker button is pressed', async () => {
    const { getByLabelText } = await render(<Wrapped />);
    speak.mockClear();
    // Speaker starts unmuted; pressing it mutes.
    await fireEvent.press(getByLabelText('Mute audio'));
    // Tapping the emoji row no longer speaks.
    await fireEvent.press(getByLabelText('Hear the word'));
    expect(speak).not.toHaveBeenCalled();
    // Speaker now reports its muted state.
    expect(getByLabelText('Unmute audio')).toBeTruthy();
  });

  it('un-mutes when the muted speaker button is pressed again', async () => {
    const { getByLabelText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Mute audio'));
    await fireEvent.press(getByLabelText('Unmute audio'));
    speak.mockClear();
    await fireEvent.press(getByLabelText('Hear the word'));
    expect(speak).toHaveBeenCalledWith(
      'Bee',
      expect.objectContaining({ language: 'en-US' })
    );
  });
});
