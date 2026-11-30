import * as React from 'react';
import styles from './dat.module.css';
import { cx } from '../ui/cx';

type Props = {
  title: string;
  defaultHidden?: boolean;
  children?: React.ReactNode;
};

export const DatFolder = (props: Props) => {
  const [isHidden, setHidden] = React.useState(props.defaultHidden == null ? false : props.defaultHidden);

  return (
    <div>
      <div className={cx(styles.folderTitle, isHidden && styles.closed)} onClick={() => setHidden(!isHidden)}>
        {props.title}
      </div>

      <div
        style={{
          display: isHidden ? 'none' : 'block',
          marginLeft: '4px',
          width: 'calc(100% - 4px)'
        }}
      >
        {props.children}
      </div>
    </div>
  );
};
