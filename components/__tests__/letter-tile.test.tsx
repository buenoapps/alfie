import { fireEvent, render } from '@testing-library/react-native';

import { LetterTile } from '@/components/letter-tile';

describe('LetterTile', () => {
  it('renders the letter', async () => {
    const { getByText } = await render(
      <LetterTile letter="A" color="#FFD86B" onPress={() => {}} />
    );
    expect(getByText('A')).toBeTruthy();
  });

  it('exposes an accessible button label', async () => {
    const { getByLabelText } = await render(
      <LetterTile letter="M" color="#FFD86B" onPress={() => {}} />
    );
    expect(getByLabelText('Letter M')).toBeTruthy();
  });

  it('fires onPress when tapped', async () => {
    const onPress = jest.fn();
    const { getByLabelText } = await render(
      <LetterTile letter="Z" color="#FFD86B" onPress={onPress} />
    );
    await fireEvent.press(getByLabelText('Letter Z'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
