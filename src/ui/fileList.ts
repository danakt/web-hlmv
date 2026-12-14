type FileLike = Pick<File, 'name' | 'size' | 'lastModified'>;

const COMPANION = /^(.+?)(t|\d\d)\.mdl$/i;

/** A texture (`xxxT.mdl`) or sequence group (`xxx01.mdl`) file that belongs to a `xxx.mdl` in the same list */
export const isCompanion = (name: string, allNames: string[]) => {
  const match = COMPANION.exec(name);
  const mainName = match && `${match[1]}.mdl`.toLowerCase();

  return Boolean(mainName && allNames.some(other => other.toLowerCase() === mainName));
};

const isSameFile = (a: FileLike, b: FileLike) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** Adds the incoming models to the list, leaving out non-models, duplicates and companion files */
export const mergeFiles = <T extends FileLike>(existing: T[], incoming: T[]) => {
  const added = incoming.filter(
    (file, index) =>
      /\.mdl$/i.test(file.name) &&
      !existing.some(other => isSameFile(other, file)) &&
      !incoming.slice(0, index).some(other => isSameFile(other, file))
  );
  const allNames = [...existing, ...added].map(file => file.name);
  const files = [...existing, ...added].filter(file => !isCompanion(file.name, allNames));
  const firstNewIndex = files.findIndex(file => added.includes(file));

  return { files, firstNewIndex };
};
