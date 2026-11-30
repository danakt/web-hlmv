import { parseStored } from '../usePersistentState';

test.each<[string | null, string | boolean | number, string | boolean | number]>([
  [null, 90, 90],
  ['75', 90, 75],
  ['abc', 90, 90],
  ['true', false, true],
  ['false', true, false],
  ['display', 'model', 'display']
])('parseStored(%p, %p) → %p', (stored, initial, expected) => expect(parseStored(stored, initial)).toBe(expected));
