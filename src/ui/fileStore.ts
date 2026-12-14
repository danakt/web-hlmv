type Session = { files: File[]; index: number };

const DB_NAME = '__hlmv_files';
const STORE = 'session';
const KEY = 'current';

const request = <T>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const openStore = async (mode: IDBTransactionMode) => {
  const open = indexedDB.open(DB_NAME, 1);
  open.onupgradeneeded = () => open.result.createObjectStore(STORE);
  const db = await request(open);

  return db.transaction(STORE, mode).objectStore(STORE);
};

/** Reads the files opened in the last visit */
export const loadSession = async (): Promise<Session | undefined> => {
  try {
    return await request<Session | undefined>((await openStore('readonly')).get(KEY));
  } catch (error) {
    console.warn('Could not restore the opened models', error);
    return undefined;
  }
};

/** Keeps the opened files for the next visit; without IndexedDB they are just not kept */
export const saveSession = async (session: Session) => {
  try {
    await request((await openStore('readwrite')).put(session, KEY));
  } catch (error) {
    console.warn('Could not keep the opened models', error);
  }
};
