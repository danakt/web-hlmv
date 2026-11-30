import * as React from 'react';
import { render } from 'github-buttons';
import styles from './GithubButton.module.css';

/**
 * Github button to get started :)
 */
export const GithubButton = () => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let isMounted = true;

    render(
      {
        href: 'https://github.com/danakt/web-hlmv',
        'data-show-count': true,
        'aria-label': 'Star danakt/web-hlmv on GitHub',
        'data-text': 'Star'
      },
      button => isMounted && containerRef.current?.replaceChildren(button)
    );

    return () => {
      isMounted = false;
    };
  }, []);

  return <div className={styles.wrapper} ref={containerRef} />;
};
