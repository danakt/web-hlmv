import { isCompanion, mergeFiles } from '../fileList';

const file = (name: string, size = 1, lastModified = 0) => ({ name, size, lastModified });
const names = (files: Array<{ name: string }>) => files.map(item => item.name);

test('treats texture and sequence files as companions only next to their model', () => {
  expect(isCompanion('barneyT.mdl', ['barney.mdl', 'barneyT.mdl'])).toBe(true);
  expect(isCompanion('BARNEY01.MDL', ['barney.mdl'])).toBe(true);
  expect(isCompanion('barneyT.mdl', ['barneyT.mdl'])).toBe(false);
  expect(isCompanion('robot.mdl', ['robot.mdl', 'scientist.mdl'])).toBe(false);
  expect(isCompanion('robot.mdl', ['robo.mdl', 'robot.mdl'])).toBe(true);
});

test('keeps only new models and selects the first one added', () => {
  const existing = [file('a.mdl')];
  const { files, firstNewIndex } = mergeFiles(existing, [
    file('a.mdl'),
    file('b.mdl'),
    file('bT.mdl'),
    file('b01.mdl'),
    file('readme.txt'),
    file('c.MDL'),
    file('c.MDL')
  ]);

  expect(names(files)).toEqual(['a.mdl', 'b.mdl', 'c.MDL']);
  expect(firstNewIndex).toBe(1);
});

test('keeps a file with the same name but different contents', () => {
  expect(names(mergeFiles([file('a.mdl')], [file('a.mdl', 2)]).files)).toEqual(['a.mdl', 'a.mdl']);
});

test('reports no new file when nothing was added', () => {
  expect(mergeFiles([file('a.mdl')], [file('a.mdl'), file('x.txt')]).firstNewIndex).toBe(-1);
});
