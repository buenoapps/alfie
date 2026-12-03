import { fireEvent, render } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import AlphabetScreen from '@/app/alphabet';
import { LanguageProvider } from '@/contexts/language';

function renderAlphabet() {
  return render(
    <LanguageProvider>
      <AlphabetScreen />
    </LanguageProvider>
  );
}

describe('Alphabet screen', () => {
  beforeEach(async () => {
    const router = useRouter() as unknown as { push: jest.Mock; back: jest.Mock };
    router.push.mockClear();
    router.back.mockClear();
  });

  it('renders the localized subtitle', async () => {
    const { getByText } = await renderAlphabet();
    expect(getByText('Tap a letter to learn it')).toBeTruthy();
  });

  it('renders the level title in the top bar', async () => {
    const { getByText } = await renderAlphabet();
    expect(getByText('Letters')).toBeTruthy();
  });

  it('renders a tile for every letter A–Z', async () => {
    const { getByLabelText } = await renderAlphabet();
    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      expect(getByLabelText(`Letter ${letter}`)).toBeTruthy();
    }
  });

  it('navigates to /letter/<id> when a tile is tapped', async () => {
    const router = useRouter() as unknown as { push: jest.Mock };
    const { getByLabelText } = await renderAlphabet();
    await fireEvent.press(getByLabelText('Letter B'));
    expect(router.push).toHaveBeenCalledWith('/letter/B');
  });

  it('navigates to the letter quiz when Play is tapped', async () => {
    const router = useRouter() as unknown as { push: jest.Mock };
    const { getByLabelText } = await renderAlphabet();
    await fireEvent.press(getByLabelText('Play letter game'));
    expect(router.push).toHaveBeenCalledWith('/quiz');
  });

  it('calls router.back when the home button is pressed', async () => {
    const router = useRouter() as unknown as { back: jest.Mock };
    const { getByLabelText } = await renderAlphabet();
    await fireEvent.press(getByLabelText('Back'));
    expect(router.back).toHaveBeenCalled();
  });
});
