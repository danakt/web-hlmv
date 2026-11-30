import { stepFrame } from '../frames';

test('steps forward and wraps to the first frame', () => {
  expect(stepFrame(3, 1, 11)).toBe(4);
  expect(stepFrame(10, 1, 11)).toBe(0);
});

test('steps back and wraps to the last frame', () => {
  expect(stepFrame(0, -1, 11)).toBe(10);
});

test('stays on the only frame of a single-frame sequence', () => {
  expect(stepFrame(0, 1, 1)).toBe(0);
  expect(stepFrame(0, -1, 1)).toBe(0);
});
