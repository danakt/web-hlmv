import * as React from 'react';
import styles from './LoadingScreen.module.css';

type Props = {
  children: React.ReactNode;
};

export const LoadingScreen = (props: Props) => (
  <div className={styles.wrapper}>
    <div className={styles.text}>{props.children}</div>
  </div>
);
