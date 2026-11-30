import * as React from 'react';
import styles from './WeaponOverlay.module.css';
import { cx } from './cx';
import { getGameFrame } from '../lib/weaponFrame';

type Props = {
  width: number;
  height: number;
  showCrosshair: boolean;
  showGuidelines: boolean;
};

/**
 * Dims what the game would not show and draws the crosshair and guidelines over the game frame
 */
export const WeaponOverlay = (props: Props) => {
  const frame = getGameFrame(props.width, props.height);
  const bottom = props.height - frame.y - frame.height;

  return (
    <div className={styles.overlay}>
      {frame.y > 0 && <div className={styles.bar} style={{ top: 0, height: frame.y }} />}
      {bottom > 0 && <div className={styles.bar} style={{ bottom: 0, height: bottom }} />}

      <div className={styles.frame} style={{ left: frame.x, top: frame.y, width: frame.width, height: frame.height }}>
        {props.showGuidelines && (
          <React.Fragment>
            <div className={cx(styles.line, styles.horizontal)} />
            <div className={cx(styles.line, styles.vertical)} />
          </React.Fragment>
        )}

        {props.showCrosshair && (
          <svg className={styles.crosshair} viewBox="0 0 17 17" aria-hidden="true">
            <path d="M8.5 1v6M8.5 10v6M1 8.5h6M10 8.5h6" stroke="#000" strokeOpacity="0.6" strokeWidth="3" />
            <path d="M8.5 1v6M8.5 10v6M1 8.5h6M10 8.5h6" stroke="#fff" strokeWidth="1" />
          </svg>
        )}
      </div>
    </div>
  );
};
