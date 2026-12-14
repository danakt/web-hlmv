import * as React from 'react';
import { mergeFiles } from './fileList';
import { loadSession, saveSession } from './fileStore';

type Data = {
  buffer: null | ArrayBuffer;
  isLoading: boolean;
  fileNames: string[];
  /** Index of the shown file in `fileNames`, -1 when the model came from a URL */
  fileIndex: number;
};

type Actions = {
  addFiles: (files: File[]) => void;
  replaceFiles: (files: File[]) => void;
  selectFile: (index: number) => void;
  removeFile: (index: number) => void;
  setFileUrl: (fileUrl: string) => void;
};

type Props = {
  defaultFileUrl?: string | null;
  children: (data: Data, actions: Actions) => React.ReactNode;
};

/**
 * Manages the opened model files and the buffer of the shown one
 */
export const FileContainer = (props: Props) => {
  const [files, setFiles] = React.useState<File[]>([]);
  const [fileIndex, setFileIndex] = React.useState(-1);
  // Loading until the files of the last visit are restored
  const [isLoading, setLoadingState] = React.useState(true);
  const [isRestored, setRestored] = React.useState(false);
  const [buffer, setBuffer] = React.useState<null | ArrayBuffer>(null);
  // Only the latest request may set the buffer, so a slow read can't replace a newer pick
  const requestRef = React.useRef(0);

  const loadBuffer = async (getBuffer: () => Promise<ArrayBuffer>) => {
    const request = ++requestRef.current;
    setLoadingState(true);

    try {
      const nextBuffer = await getBuffer();

      if (request === requestRef.current) {
        setBuffer(nextBuffer);
      }
    } catch (error) {
      console.error('Could not read the model', error);
    } finally {
      if (request === requestRef.current) {
        setLoadingState(false);
      }
    }
  };

  const selectFile = (index: number, list = files) => {
    setFileIndex(index);
    loadBuffer(() => list[index].arrayBuffer());
  };

  const setFileUrl = (fileUrl: string) => {
    setFileIndex(-1);
    loadBuffer(() => fetch(fileUrl).then(resp => resp.arrayBuffer()));
  };

  const addFiles = (incoming: File[]) => {
    const { files: nextFiles, firstNewIndex } = mergeFiles(files, incoming);

    if (firstNewIndex >= 0) {
      setFiles(nextFiles);
      selectFile(firstNewIndex, nextFiles);
    }
  };

  /** Opens only the given models; keeps the list when none of them is a model */
  const replaceFiles = (incoming: File[]) => {
    const { files: nextFiles } = mergeFiles([], incoming);

    if (nextFiles.length) {
      setFiles(nextFiles);
      selectFile(0, nextFiles);
    }
  };

  const removeFile = (index: number) => {
    const nextFiles = files.filter((_, i) => i !== index);
    setFiles(nextFiles);

    if (!nextFiles.length) {
      requestRef.current++;
      setFileIndex(-1);
      setBuffer(null);
      setLoadingState(false);
    } else if (index === fileIndex) {
      selectFile(Math.min(index, nextFiles.length - 1), nextFiles);
    } else if (index < fileIndex) {
      setFileIndex(fileIndex - 1);
    }
  };

  React.useEffect(() => {
    if (props.defaultFileUrl) {
      // shortcut: the demo link neither restores nor keeps files, so it can't wipe the saved ones; merge them if users ask
      setFileUrl(props.defaultFileUrl);
      return;
    }

    loadSession().then(session => {
      if (session?.files.length) {
        setFiles(session.files);
        selectFile(Math.min(Math.max(session.index, 0), session.files.length - 1), session.files);
      } else {
        setLoadingState(false);
      }

      setRestored(true);
    });
  }, []);

  React.useEffect(() => {
    if (isRestored) {
      saveSession({ files, index: fileIndex });
    }
  }, [files, fileIndex, isRestored]);

  return (
    <React.Fragment>
      {props.children(
        { buffer, isLoading, fileNames: files.map(file => file.name), fileIndex },
        { addFiles, replaceFiles, selectFile, removeFile, setFileUrl }
      )}
    </React.Fragment>
  );
};
