import * as React from 'react';
import styles from './AppLayout.module.css';
import { cx } from '../cx';

type Props = {
  topBar: React.ReactNode;
  viewport: React.ReactNode;
  timeline?: React.ReactNode;
  sidebar: React.ReactNode;
  isSidebarCollapsed: boolean;
};

/**
 * Places the viewport next to the sidebar, so panels shrink the model's area instead of covering it
 */
export const AppLayout = (props: Props) => (
  <div className={cx(styles.layout, props.isSidebarCollapsed && styles.collapsed)}>
    <header className={styles.topBar}>{props.topBar}</header>
    <main className={styles.viewport}>{props.viewport}</main>
    {props.timeline && <div className={styles.timeline}>{props.timeline}</div>}
    <aside className={styles.sidebar}>{props.sidebar}</aside>
  </div>
);
