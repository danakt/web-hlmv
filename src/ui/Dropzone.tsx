import * as React from 'react';
import styles from './Dropzone.module.css';
import { cx } from './cx';

type Props = {
  isDragActive: boolean;
  backgroundColor: string;
  onClick?: (event: React.MouseEvent<HTMLElement, MouseEvent>) => void;
  children: React.ReactNode;
};

/**
 * Dropzone
 */
export const Dropzone = (props: Props) => {
  const transparentColor = React.useMemo(() => {
    const r = parseInt(props.backgroundColor.substring(1, 3), 16);
    const g = parseInt(props.backgroundColor.substring(3, 5), 16);
    const b = parseInt(props.backgroundColor.substring(5, 7), 16);

    // Setting half-opacity
    return `rgba(${r}, ${g}, ${b}, ${0.7})`;
  }, [props.backgroundColor]);

  return (
    <div
      className={cx(styles.wrapper, props.isDragActive && styles.dragActive)}
      style={{ backgroundColor: transparentColor }}
      onClick={props.onClick}
    >
      <div className={styles.borderedBox}>
        <div className={styles.description}>{props.children}</div>
      </div>
    </div>
  );
};
