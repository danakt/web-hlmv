import * as React from 'react';

type Stored = string | boolean | number;

export const parseStored = <T extends Stored>(stored: string | null, initial: T): T => {
  if (stored === null) {
    return initial;
  }

  if (typeof initial === 'boolean') {
    return (stored === 'true') as T;
  }

  if (typeof initial === 'number') {
    const value = Number(stored);

    return (stored.trim() !== '' && Number.isFinite(value) ? value : initial) as T;
  }

  return stored as T;
};

/**
 * State that is kept in `localStorage` between visits
 */
export const usePersistentState = <T extends Stored>(key: string, initial: T): [T, (value: T) => void] => {
  const [value, setValue] = React.useState<T>(() => parseStored(localStorage.getItem(key), initial));

  React.useEffect(() => {
    localStorage.setItem(key, String(value));
  }, [key, value]);

  return [value, setValue];
};
