import * as React from 'react';
import styles from './TopBar.module.css';
import { CloseIcon, FolderIcon, PlusIcon, StepBackIcon, StepForwardIcon } from './icons';
import { GithubButton } from './GithubButton';
import { Select } from './controls/Select';
import { useHotkeys } from './useHotkeys';
import type { ViewMode } from './useWeaponSettings';

type Props = {
  modelName?: string;
  /** Opens models in place of the current ones */
  onOpenFile: () => void;
  /** Adds models to the current ones */
  onAddFiles: () => void;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
  fileNames: string[];
  /** -1 when the shown model is not from the file list */
  fileIndex: number;
  onSelectFile: (index: number) => void;
  onRemoveFile: (index: number) => void;
};

const VIEW_MODES: Array<{ mode: ViewMode; label: string; title: string }> = [
  { mode: 'orbit', label: 'Orbit', title: 'Orbit camera' },
  { mode: 'weapon', label: '1st', title: 'First-person weapon view' }
];

export const TopBar = (props: Props) => {
  const { fileNames, fileIndex } = props;
  const hasFiles = fileIndex >= 0;
  const canBrowse = hasFiles && fileNames.length > 1;
  // Wraps around both ends of the list
  const step = (delta: number) => props.onSelectFile((fileIndex + delta + fileNames.length) % fileNames.length);

  useHotkeys(canBrowse ? { prevFile: () => step(-1), nextFile: () => step(1) } : {});

  return (
    <div className={styles.topBar}>
      {/* One group, so the bar keeps its left / view modes / GitHub layout */}
      <div className={styles.left}>
        <button
          type="button"
          className={styles.openButton}
          title={hasFiles ? 'Open models' : props.modelName ? `${props.modelName}\nOpen another model` : 'Open model'}
          aria-label={hasFiles ? 'Open models' : undefined}
          onClick={props.onOpenFile}
        >
          <FolderIcon />
          {/* Models store the path they were compiled at, often a long Windows path */}
          {!hasFiles && <span className={styles.name}>{props.modelName?.split(/[\\/]/).pop() ?? 'Open model'}</span>}
        </button>

        {hasFiles && (
          <button
            type="button"
            className={styles.openButton}
            title="Add models"
            aria-label="Add models"
            onClick={props.onAddFiles}
          >
            <PlusIcon />
          </button>
        )}

        {hasFiles && (
          <div className={styles.files} role="group" aria-label="Opened models">
            {canBrowse ? (
              <React.Fragment>
                <button
                  type="button"
                  className={styles.fileButton}
                  title="Previous model (↑)"
                  aria-label="Previous model"
                  onClick={() => step(-1)}
                >
                  <StepBackIcon />
                </button>
                <Select
                  className={styles.fileSelect}
                  label="Model"
                  items={fileNames}
                  value={fileIndex}
                  onChange={props.onSelectFile}
                />
                {/* Wide enough for the largest index, so the count doesn't change width (the font is monospace) */}
                <span className={styles.fileCount} style={{ minWidth: `${String(fileNames.length).length * 2 + 3}ch` }}>
                  {fileIndex + 1} / {fileNames.length}
                </span>
                <button
                  type="button"
                  className={styles.fileButton}
                  title="Next model (↓)"
                  aria-label="Next model"
                  onClick={() => step(1)}
                >
                  <StepForwardIcon />
                </button>
              </React.Fragment>
            ) : (
              <span className={styles.fileName}>{fileNames[fileIndex]}</span>
            )}
            <button
              type="button"
              className={styles.fileButton}
              title={`Remove ${fileNames[fileIndex]}`}
              aria-label={`Remove ${fileNames[fileIndex]}`}
              onClick={() => props.onRemoveFile(fileIndex)}
            >
              <CloseIcon />
            </button>
          </div>
        )}
      </div>

      {props.viewMode && props.onViewModeChange && (
        <div className={styles.viewModes} role="group" aria-label="Camera">
          {VIEW_MODES.map(({ mode, label, title }) => (
            <button
              key={mode}
              type="button"
              className={styles.viewMode}
              title={title}
              aria-pressed={props.viewMode === mode}
              onClick={() => props.onViewModeChange!(mode)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <GithubButton />
    </div>
  );
};
