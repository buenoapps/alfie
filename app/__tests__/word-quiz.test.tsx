import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';

import WordQuizScreen from '@/app/word-quiz';
import { AudioProvider } from '@/contexts/audio';
import { LanguageProvider } from '@/contexts/language';

const speak = Speech.speak as unknown as jest.Mock;
const stop = Speech.stop as unknown as jest.Mock;

function renderQuiz() {
  return render(
    <LanguageProvider>
      <AudioProvider>
        <WordQuizScreen />
      </AudioProvider>
    </LanguageProvider>
  );
}

describe('Word quiz screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.useFakeTimers();
    speak.mockClear();
    stop.mockClear();
    const router = useRouter() as unknown as { back: jest.Mock };
    router.back.mockClear();
    // Identity shuffle so the answer is always at option index 0 and the
    // round picks the first 5 words from the EN list.
    jest.spyOn(Math, 'random').mockReturnValue(0.9999);
  });

  afterEach(async () => {
    jest.useRealTimers();
    (Math.random as jest.Mock).mockRestore?.();
  });

  it('renders the title and progress 1 / 5', async () => {
    const { getByText } = await renderQuiz();
    expect(getByText('Word game')).toBeTruthy();
    expect(getByText('1 / 5')).toBeTruthy();
  });

  it('renders 4 word buttons for each question', async () => {
    const { getAllByLabelText } = await renderQuiz();
    const buttons = getAllByLabelText(/^Word [A-Za-z]+$/);
    expect(buttons).toHaveLength(4);
  });

  it('auto-speaks the answer on mount', async () => {
    await renderQuiz();
    expect(speak).toHaveBeenCalledWith(
      'Mum',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('replays the word when the emoji card is tapped', async () => {
    const { getByLabelText } = await renderQuiz();
    speak.mockClear();
    await fireEvent.press(getByLabelText('Hear the word'));
    expect(speak).toHaveBeenCalledWith(
      'Mum',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('shakes a wrong answer without advancing', async () => {
    const { getAllByLabelText, getByText } = await renderQuiz();
    const buttons = getAllByLabelText(/^Word [A-Za-z]+$/);
    const wrong = buttons[3];
    await fireEvent.press(wrong);
    expect(getByText('1 / 5')).toBeTruthy();
    expect(wrong.props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    );
  });

  it('flags the correct answer and advances after the timer', async () => {
    const { getAllByLabelText, getByText } = await renderQuiz();
    const correct = getAllByLabelText(/^Word [A-Za-z]+$/)[0];
    await fireEvent.press(correct);
    const flagged = getAllByLabelText(/^Word [A-Za-z]+$/)[0];
    expect(flagged.props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true })
    );

    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByText('2 / 5')).toBeTruthy();
  });

  it('shows the done view with score 5 after answering all five correctly', async () => {
    const { getAllByLabelText, getByText } = await renderQuiz();
    for (let i = 0; i < 5; i++) {
      const correct = getAllByLabelText(/^Word [A-Za-z]+$/)[0];
      await fireEvent.press(correct);
      await act(() => {
        jest.advanceTimersByTime(1000);
      });
    }
    expect(getByText('All done!')).toBeTruthy();
    expect(getByText('You got 5 out of 5!')).toBeTruthy();
  });

  it('returns home when the home button is pressed', async () => {
    const router = useRouter() as unknown as { back: jest.Mock };
    const { getByLabelText } = await renderQuiz();
    await fireEvent.press(getByLabelText('Back'));
    expect(router.back).toHaveBeenCalled();
  });

  describe('with audio muted', () => {
    beforeEach(async () => {
      await AsyncStorage.setItem('alfie:audio-enabled', '0');
    });

    it('does not speak the answer on mount', async () => {
      const { getAllByLabelText } = await renderQuiz();
      await waitFor(() =>
        expect(getAllByLabelText(/^Word [A-Za-z]+$/)).toHaveLength(4)
      );
      speak.mockClear();
      await fireEvent.press(getAllByLabelText('Hear the word')[0]);
      expect(speak).not.toHaveBeenCalled();
    });

    it('does not speak the choice on option taps', async () => {
      const { getAllByLabelText } = await renderQuiz();
      await waitFor(() =>
        expect(getAllByLabelText(/^Word [A-Za-z]+$/)).toHaveLength(4)
      );
      speak.mockClear();
      await fireEvent.press(getAllByLabelText(/^Word [A-Za-z]+$/)[0]);
      expect(speak).not.toHaveBeenCalled();
    });
  });
});
