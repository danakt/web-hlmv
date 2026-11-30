import * as React from 'react';
import styles from './GithubButton.module.css';

/**
 * Github button to get started :)
 */
export const GithubButton = () => (
  <div className={styles.wrapper}>
    <a
      className="github-button"
      href="https://github.com/danakt/web-hlmv"
      data-show-count="true"
      aria-label="Star danakt/web-hlmv on GitHub"
    >
      Star
    </a>
  </div>
);
