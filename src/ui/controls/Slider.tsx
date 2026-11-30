import * as React from 'react';
import * as RadixSlider from '@radix-ui/react-slider';
import styles from './controls.module.css';
import { cx } from '../cx';

type Props = {
  value: number;
  min: number;
  max: number;
  step?: number;
  label: string;
  onChange: (value: number) => void;
  onChangeStart?: () => void;
  onChangeComplete?: () => void;
  className?: string;
};

export const Slider = (props: Props) => {
  // Keyboard changes commit without a pointer press, so they must not end a drag that never started
  const isDraggingRef = React.useRef(false);

  return (
    <RadixSlider.Root
      className={cx(styles.slider, props.className)}
      value={[props.value]}
      min={props.min}
      max={props.max}
      step={props.step ?? 1}
      disabled={props.max <= props.min}
      onPointerDown={() => {
        isDraggingRef.current = true;
        props.onChangeStart?.();
      }}
      onValueChange={([value]) => props.onChange(value)}
      onValueCommit={() => {
        if (isDraggingRef.current) {
          isDraggingRef.current = false;
          props.onChangeComplete?.();
        }
      }}
    >
      <RadixSlider.Track className={styles.sliderTrack}>
        <RadixSlider.Range className={styles.sliderRange} />
      </RadixSlider.Track>
      <RadixSlider.Thumb className={styles.sliderThumb} aria-label={props.label} />
    </RadixSlider.Root>
  );
};
