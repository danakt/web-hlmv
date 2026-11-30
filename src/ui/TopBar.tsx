import * as React from 'react';
import styles from './TopBar.module.css';
import { FolderIcon } from './icons';
import { GithubButton } from './GithubButton';

type Props = {
  modelName?: string;
  onOpenFile: () => void;
};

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

    <GithubButton />
  </div>
);
