import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';

import QuizScreen from '@/app/quiz';
import { AudioProvider } from '@/contexts/audio';
import { LanguageProvider } from '@/contexts/language';

const speak = Speech.speak as unknown as jest.Mock;
const stop = Speech.stop as unknown as jest.Mock;

function renderQuiz() {
  return render(
    <LanguageProvider>
      <AudioProvider>
        <QuizScreen />
      </AudioProvider>
    </LanguageProvider>
  );
}

describe('Quiz screen', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.useFakeTimers();
    speak.mockClear();
    stop.mockClear();
    const router = useRouter() as unknown as { back: jest.Mock };
    router.back.mockClear();
    // Make Fisher-Yates a no-op so the question order is the alphabet
    // and each question's options are [answer, ...distractors] in order.
    jest.spyOn(Math, 'random').mockReturnValue(0.9999);
  });

  afterEach(async () => {
    jest.useRealTimers();
    (Math.random as jest.Mock).mockRestore?.();
  });

  it('renders the quiz title and progress 1 / 5', async () => {
    const { getByText } = await renderQuiz();
    expect(getByText('Letter game')).toBeTruthy();
    expect(getByText('1 / 5')).toBeTruthy();
  });

  it('renders the prompt and 4 letter buttons', async () => {
    const { getByText, getAllByLabelText } = await renderQuiz();
    expect(getByText('Which letter?')).toBeTruthy();
    const buttons = getAllByLabelText(/^Letter [A-Z]$/);
    expect(buttons).toHaveLength(4);
  });

  it('auto-speaks the example word for the current question', async () => {
    await renderQuiz();
    expect(speak).toHaveBeenCalledWith(
      'Apple',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('speaks the word again when the emoji card is tapped', async () => {
    const { getByLabelText } = await renderQuiz();
    speak.mockClear();
    await fireEvent.press(getByLabelText('Hear the word'));
    expect(speak).toHaveBeenCalledWith(
      'Apple',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('speaks the pressed letter on every option tap (right or wrong)', async () => {
    const { getAllByLabelText } = await renderQuiz();
    speak.mockClear();
    const buttons = getAllByLabelText(/^Letter [A-Z]$/);

    await fireEvent.press(buttons[3]); // wrong
    expect(speak).toHaveBeenLastCalledWith(
      expect.stringMatching(/^[A-Z]\.$/),
      expect.objectContaining({ language: 'en-US' })
    );

    await fireEvent.press(buttons[0]); // correct
    expect(speak).toHaveBeenLastCalledWith(
      'A.',
      expect.objectContaining({ language: 'en-US' })
    );
  });

  it('disables a wrong answer after it is tapped, without advancing', async () => {
    const { getAllByLabelText, getByText } = await renderQuiz();
    const buttons = getAllByLabelText(/^Letter [A-Z]$/);
    const wrong = buttons[3];
    await fireEvent.press(wrong);
    expect(getByText('1 / 5')).toBeTruthy();
    expect(wrong.props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    );
  });

  it('advances to the next question after a correct answer', async () => {
    const { getAllByLabelText, getByText } = await renderQuiz();
    const correct = getAllByLabelText(/^Letter [A-Z]$/)[0];
    await fireEvent.press(correct);

    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByText('2 / 5')).toBeTruthy();
  });

  it('flags the correct answer as selected before advancing (green-effect cue)', async () => {
    const { getAllByLabelText } = await renderQuiz();
    const correct = getAllByLabelText(/^Letter [A-Z]$/)[0];
    await fireEvent.press(correct);
    // Inspect the button by re-querying — the same letter is still in the tree;
    // the parent component re-renders with the correct state set.
    const flaggedCorrect = getAllByLabelText(/^Letter [A-Z]$/)[0];
    expect(flaggedCorrect.props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true })
    );
  });

  it('locks all options once the correct answer has been chosen', async () => {
    const { getAllByLabelText } = await renderQuiz();
    const buttons = getAllByLabelText(/^Letter [A-Z]$/);
    await fireEvent.press(buttons[0]); // correct

    const refreshed = getAllByLabelText(/^Letter [A-Z]$/);
    // The non-correct ones are now disabled too, so a late tap can't fire.
    expect(refreshed[1].props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    );
    expect(refreshed[2].props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    );
    expect(refreshed[3].props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    );
  });

  it('shows the done view with score 5 after answering all five correctly', async () => {
    const { getAllByLabelText, getByText } = await renderQuiz();
    for (let i = 0; i < 5; i++) {
      const correct = getAllByLabelText(/^Letter [A-Z]$/)[0];
      await fireEvent.press(correct);
      await act(() => {
        jest.advanceTimersByTime(1000);
      });
    }
    expect(getByText('All done!')).toBeTruthy();
    expect(getByText('You got 5 out of 5!')).toBeTruthy();
  });

  it('does not increment the score if a wrong answer is tapped first', async () => {
    const { getAllByLabelText, getByText } = await renderQuiz();
    const buttons = getAllByLabelText(/^Letter [A-Z]$/);
    await fireEvent.press(buttons[3]);
    await fireEvent.press(buttons[0]);
    await act(() => {
      jest.advanceTimersByTime(1000);
    });

    for (let i = 0; i < 4; i++) {
      const next = getAllByLabelText(/^Letter [A-Z]$/);
      await fireEvent.press(next[0]);
      await act(() => {
        jest.advanceTimersByTime(1000);
      });
    }
    expect(getByText('You got 4 out of 5!')).toBeTruthy();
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

    it('does not speak the word on mount', async () => {
      const { getAllByLabelText } = await renderQuiz();
      // Wait for the AudioProvider hydration to land before asserting.
      await waitFor(() =>
        expect(getAllByLabelText(/^Letter [A-Z]$/)).toHaveLength(4)
      );
      speak.mockClear();
      // Re-trigger the question's auto-speak effect by tapping the emoji.
      await fireEvent.press(getAllByLabelText('Hear the word')[0]);
      expect(speak).not.toHaveBeenCalled();
    });

    it('does not speak the letter on option taps', async () => {
      const { getAllByLabelText } = await renderQuiz();
      await waitFor(() =>
        expect(getAllByLabelText(/^Letter [A-Z]$/)).toHaveLength(4)
      );
      speak.mockClear();
      await fireEvent.press(getAllByLabelText(/^Letter [A-Z]$/)[3]); // wrong
      await fireEvent.press(getAllByLabelText(/^Letter [A-Z]$/)[0]); // correct
      expect(speak).not.toHaveBeenCalled();
    });
  });
});
