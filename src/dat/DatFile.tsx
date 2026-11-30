import * as React from 'react';
import styles from './dat.module.css';
import { DatItem } from './DatItem';
import { DatLabelText } from './DatLabelText';
import { DatInput } from './DatInput';

type Props = {
  onChange?: (value: File) => void;
  label: React.ReactNode;
  disabled?: boolean;
};

export const DatFile = (props: Props) => (
  <DatItem>
    <DatLabelText>{props.label}</DatLabelText>

    <div className={styles.fileWrapper}>
      <DatInput className={styles.fileButton} type="button" value="Upload a file" />

      <input
        className={styles.fileInput}
        style={{ width: '60%' }}
        type="file"
        onChange={event => {
          if (typeof props.onChange === 'function') {
            const files: File[] = Array.from(event.target.files || []);

            if (files.length) {
              props.onChange(files[0]);
            }
          }
        }}
        disabled={props.disabled}
      />
    </div>
  </DatItem>
);
