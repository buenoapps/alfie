import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { Linking } from 'react-native';

import SettingsScreen from '@/app/settings';
import { AudioProvider } from '@/contexts/audio';
import { LanguageProvider } from '@/contexts/language';

function renderSettings() {
  return render(
    <LanguageProvider>
      <AudioProvider>
        <SettingsScreen />
      </AudioProvider>
    </LanguageProvider>
  );
}

describe('Settings screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    const router = useRouter() as unknown as { back: jest.Mock; push: jest.Mock };
    router.back.mockClear();
    router.push.mockClear();
    jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined as never);
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    (Linking.openURL as jest.Mock).mockClear();
    (Linking.canOpenURL as jest.Mock).mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the localized title and section headers', () => {
    const { getByText } = renderSettings();
    expect(getByText('Settings')).toBeTruthy();
    expect(getByText('PREFERENCES')).toBeTruthy();
    expect(getByText('SUPPORT')).toBeTruthy();
    expect(getByText('ABOUT')).toBeTruthy();
  });

  it('renders the language toggle inside the preferences card', () => {
    const { getByLabelText } = renderSettings();
    expect(getByLabelText('Language EN')).toBeTruthy();
    expect(getByLabelText('Language DE')).toBeTruthy();
  });

  it('renders all support action rows', () => {
    const { getByLabelText } = renderSettings();
    expect(getByLabelText('Rate the app')).toBeTruthy();
    expect(getByLabelText('Send feedback')).toBeTruthy();
    expect(getByLabelText('Contact')).toBeTruthy();
  });

  it('renders the version from app config', () => {
    const { getByText } = renderSettings();
    expect(getByText('Version')).toBeTruthy();
    expect(getByText('1.0.0')).toBeTruthy();
  });

  it('calls router.back when the back button is pressed', () => {
    const router = useRouter() as unknown as { back: jest.Mock };
    const { getByLabelText } = renderSettings();
    fireEvent.press(getByLabelText('Back'));
    expect(router.back).toHaveBeenCalled();
  });

  it('opens a mailto link with feedback subject when Send feedback is pressed', async () => {
    const openURL = Linking.openURL as jest.Mock;
    const { getByLabelText } = renderSettings();
    fireEvent.press(getByLabelText('Send feedback'));
    await waitFor(() => expect(openURL).toHaveBeenCalled());
    const url = openURL.mock.calls[0][0] as string;
    expect(url.startsWith('mailto:hello@buenoapps.com')).toBe(true);
    expect(url).toContain('Alfie%20feedback');
  });

  it('opens a mailto link with contact subject when Contact is pressed', async () => {
    const openURL = Linking.openURL as jest.Mock;
    const { getByLabelText } = renderSettings();
    fireEvent.press(getByLabelText('Contact'));
    await waitFor(() => expect(openURL).toHaveBeenCalled());
    const url = openURL.mock.calls[0][0] as string;
    expect(url.startsWith('mailto:hello@buenoapps.com')).toBe(true);
  });

  it('opens a store URL when Rate the app is pressed', async () => {
    const openURL = Linking.openURL as jest.Mock;
    const { getByLabelText } = renderSettings();
    fireEvent.press(getByLabelText('Rate the app'));
    await waitFor(() => expect(openURL).toHaveBeenCalled());
    const url = openURL.mock.calls[0][0] as string;
    expect(url).toMatch(/apps\.apple\.com|play\.google\.com|itms-apps:|market:/);
  });

  it('toggles audio when the sound switch is flipped', async () => {
    const { getByLabelText } = renderSettings();
    const sound = getByLabelText('Sound');
    expect(sound.props.value).toBe(true);
    fireEvent(sound, 'valueChange', false);
    await waitFor(() => expect(getByLabelText('Sound').props.value).toBe(false));
  });

  it('renders German strings when the language is DE', () => {
    const { getByLabelText, getByText, queryByText } = renderSettings();
    fireEvent.press(getByLabelText('Language DE'));
    expect(getByText('Einstellungen')).toBeTruthy();
    expect(getByText('EINSTELLUNGEN')).toBeTruthy();
    expect(getByText('Ton')).toBeTruthy();
    expect(getByText('App bewerten')).toBeTruthy();
    expect(queryByText('Rate the app')).toBeNull();
  });
});
