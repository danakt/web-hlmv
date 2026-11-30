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
    <button type="button" className={styles.openButton} title="Open model" onClick={props.onOpenFile}>
      <FolderIcon />
      <span className={styles.name}>{props.modelName ?? 'Open model'}</span>
    </button>

    <GithubButton />
  </div>
);
