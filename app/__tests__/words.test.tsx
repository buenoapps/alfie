import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import WordsScreen from '@/app/words';
import { LanguageProvider, useLanguage } from '@/contexts/language';

function Wrapped({ initialLang = 'en' as 'en' | 'de' }) {
  return (
    <LanguageProvider>
      <SetLang lang={initialLang} />
      <WordsScreen />
    </LanguageProvider>
  );
}

function SetLang({ lang }: { lang: 'en' | 'de' }) {
  const { setLang } = useLanguage();
  if (lang !== 'en') setLang(lang);
  return null;
}

describe('Words screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    const router = useRouter() as unknown as { push: jest.Mock; back: jest.Mock };
    router.push.mockClear();
    router.back.mockClear();
  });

  it('renders the EN word list by default', async () => {
    const { getByLabelText } = await render(<Wrapped />);
    expect(getByLabelText('Word Mum')).toBeTruthy();
    expect(getByLabelText('Word Dad')).toBeTruthy();
    expect(getByLabelText('Word Sun')).toBeTruthy();
  });

  it('renders the level title in the top bar', async () => {
    const { getByText } = await render(<Wrapped />);
    expect(getByText('Words')).toBeTruthy();
    expect(getByText('Tap a word to learn it')).toBeTruthy();
  });

  it('renders the German level title when language is German', async () => {
    const { getByText } = await render(<Wrapped initialLang="de" />);
    expect(getByText('Wörter')).toBeTruthy();
  });

  it('renders the DE word list when language is German', async () => {
    const { getByLabelText } = await render(<Wrapped initialLang="de" />);
    expect(getByLabelText('Word Mama')).toBeTruthy();
    expect(getByLabelText('Word Papa')).toBeTruthy();
    expect(getByLabelText('Word Kaka')).toBeTruthy();
  });

  it('navigates to /word/<id> when a tile is tapped', async () => {
    const router = useRouter() as unknown as { push: jest.Mock };
    const { getByLabelText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Word Mum'));
    expect(router.push).toHaveBeenCalledWith('/word/mum');
  });

  it('navigates to /word-quiz when Play is tapped', async () => {
    const router = useRouter() as unknown as { push: jest.Mock };
    const { getByLabelText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Play word game'));
    expect(router.push).toHaveBeenCalledWith('/word-quiz');
  });

  it('calls router.back when the home button is pressed', async () => {
    const router = useRouter() as unknown as { back: jest.Mock };
    const { getByLabelText } = await render(<Wrapped />);
    await fireEvent.press(getByLabelText('Back'));
    expect(router.back).toHaveBeenCalled();
  });
});
