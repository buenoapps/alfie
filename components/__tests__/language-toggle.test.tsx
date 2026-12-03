import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render } from '@testing-library/react-native';
import { Text } from 'react-native';

import { LanguageToggle } from '@/components/language-toggle';
import { LanguageProvider, useLanguage } from '@/contexts/language';

function Probe() {
  const { lang } = useLanguage();
  return <Text testID="lang">{lang}</Text>;
}

function renderToggle() {
  return render(
    <LanguageProvider>
      <LanguageToggle />
      <Probe />
    </LanguageProvider>
  );
}

describe('LanguageToggle', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('renders both EN and DE buttons', async () => {
    const { getByLabelText } = await renderToggle();
    expect(getByLabelText('Language EN')).toBeTruthy();
    expect(getByLabelText('Language DE')).toBeTruthy();
  });

  it('switches the language when DE is pressed', async () => {
    const { getByLabelText, getByTestId } = await renderToggle();
    expect(getByTestId('lang').props.children).toBe('en');
    await fireEvent.press(getByLabelText('Language DE'));
    expect(getByTestId('lang').props.children).toBe('de');
  });

  it('marks the active language as selected via accessibility state', async () => {
    const { getByLabelText } = await renderToggle();
    const en = getByLabelText('Language EN');
    const de = getByLabelText('Language DE');
    expect(en.props.accessibilityState).toEqual(expect.objectContaining({ selected: true }));
    expect(de.props.accessibilityState).toEqual(expect.objectContaining({ selected: false }));

    await fireEvent.press(de);
    expect(getByLabelText('Language DE').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true })
    );
    expect(getByLabelText('Language EN').props.accessibilityState).toEqual(
      expect.objectContaining({ selected: false })
    );
  });

  it('is a no-op when tapping the already-active language', async () => {
    const { getByLabelText, getByTestId } = await renderToggle();
    await fireEvent.press(getByLabelText('Language EN'));
    expect(getByTestId('lang').props.children).toBe('en');
  });
});
