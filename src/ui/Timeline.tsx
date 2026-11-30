import * as React from 'react';
import styles from './Timeline.module.css';
import controlStyles from './controls/controls.module.css';
import type { ModelControls } from './useModelControls';
import { stepFrame } from '../lib/frames';
import { Select } from './controls/Select';
import { Slider } from './controls/Slider';
import { PauseIcon, PlayIcon, StepBackIcon, StepForwardIcon } from './icons';
import { useHotkeys } from './useHotkeys';

const PLAYBACK_RATES = [0.25, 0.5, 1, 1.5, 2];

export const Timeline = ({ modelData, state, actions }: ModelControls) => {
  const { numFrames } = modelData.sequences[state.activeAnimationIndex];

  const step = (direction: number) => {
    actions.setPause(true);
    actions.setFrame(stepFrame(state.frame, direction, numFrames));
  };

  useHotkeys({ space: actions.togglePause, left: () => step(-1), right: () => step(1) });

  return (
    <div className={styles.timeline}>
      <div className={styles.buttons}>
        <button
          type="button"
          className={controlStyles.iconButton}
          title={state.isPaused ? 'Play (Space)' : 'Pause (Space)'}
          onClick={actions.togglePause}
        >
          {state.isPaused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <button type="button" className={controlStyles.iconButton} title="Previous frame (←)" onClick={() => step(-1)}>
          <StepBackIcon />
        </button>
        <button type="button" className={controlStyles.iconButton} title="Next frame (→)" onClick={() => step(1)}>
          <StepForwardIcon />
        </button>
      </div>

      <Slider
        className={styles.scrubber}
        label="Frame"
        value={state.frame}
        min={0}
        max={numFrames - 1}
        onChange={actions.setFrame}
        onChangeStart={() => actions.setTempPaused(true)}
        onChangeComplete={() => actions.setTempPaused(false)}
      />

      <span className={styles.frame}>
        {state.frame + 1} / {numFrames}
      </span>

      <Select
        className={styles.sequence}
        label="Sequence"
        value={state.activeAnimationIndex}
        items={modelData.sequences.map(sequence => sequence.label)}
        onChange={actions.setAnimation}
      />

      <Select
        className={styles.rate}
        label="Playback rate"
        value={
          PLAYBACK_RATES.includes(state.playbackRate)
            ? PLAYBACK_RATES.indexOf(state.playbackRate)
            : PLAYBACK_RATES.indexOf(1)
        }
        items={PLAYBACK_RATES.map(rate => `${rate}×`)}
        onChange={index => actions.setPlaybackRate(PLAYBACK_RATES[index])}
      />
    </div>
  );
};
