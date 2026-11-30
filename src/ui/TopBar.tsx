import * as React from 'react';
import styles from './TopBar.module.css';
import { FolderIcon } from './icons';
import { GithubButton } from './GithubButton';
import type { ViewMode } from './useWeaponSettings';

type Props = {
  modelName?: string;
  onOpenFile: () => void;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
};

const VIEW_MODES: Array<{ mode: ViewMode; label: string; title: string }> = [
  { mode: 'orbit', label: 'Orbit', title: 'Orbit camera' },
  { mode: 'weapon', label: '1st', title: 'First-person weapon view' }
];

export const TopBar = (props: Props) => (
  <div className={styles.topBar}>
    <button
      type="button"
      className={styles.openButton}
      title={props.modelName ? `${props.modelName}\nOpen another model` : 'Open model'}
      onClick={props.onOpenFile}
    >
      <FolderIcon />
      {/* Models store the path they were compiled at, often a long Windows path */}
      <span className={styles.name}>{props.modelName?.split(/[\\/]/).pop() ?? 'Open model'}</span>
    </button>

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
