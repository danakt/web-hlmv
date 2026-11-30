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
  const isDisabled = props.max <= props.min;

  // The drag ends when the pointer is released: Radix commits only changed values, so a click in place never commits
  const startDrag = () => {
    if (isDisabled) {
      return;
    }

    props.onChangeStart?.();
    window.addEventListener('pointerup', () => props.onChangeComplete?.(), { once: true });
  };

  return (
    <RadixSlider.Root
      className={cx(styles.slider, props.className)}
      value={[props.value]}
      min={props.min}
      max={props.max}
      step={props.step ?? 1}
      disabled={isDisabled}
      onPointerDown={startDrag}
      onValueChange={([value]) => props.onChange(value)}
    >
      <RadixSlider.Track className={styles.sliderTrack}>
        <RadixSlider.Range className={styles.sliderRange} />
      </RadixSlider.Track>
      <RadixSlider.Thumb className={styles.sliderThumb} aria-label={props.label} />
    </RadixSlider.Root>
  );
};
