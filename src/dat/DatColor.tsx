import * as React from 'react';
import styles from './dat.module.css';
import { DatItem } from './DatItem';
import { DatLabelText } from './DatLabelText';
import { HexColorInput, HexColorPicker } from 'react-colorful';

type Props = {
  label: React.ReactNode;
  value: string;
  onChange: (color: string) => void;
};

export const DatColor = (props: Props) => {
  const [isPickerShown, showPicker] = React.useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <DatItem>
        <DatLabelText>{props.label}</DatLabelText>

        <div className={styles.color} style={{ backgroundColor: props.value }} onClick={() => showPicker(true)}>
          {props.value}
        </div>
      </DatItem>

      {isPickerShown && (
        <React.Fragment>
          <div className={styles.colorOverlay} onClick={() => showPicker(false)} />

          <div className={styles.colorPicker}>
            <HexColorPicker color={props.value} onChange={props.onChange} />
            <HexColorInput className={styles.colorHexInput} prefixed color={props.value} onChange={props.onChange} />
          </div>
        </React.Fragment>
      )}
    </div>
  );
};
