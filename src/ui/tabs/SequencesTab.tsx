import * as React from 'react';
import styles from './tabs.module.css';
import type { ModelControls } from '../useModelControls';
import { cx } from '../cx';

export const SequencesTab = ({ modelData, state, actions }: ModelControls) => {
  const activeIndex = state.activeAnimationIndex;
  const sequence = modelData.sequences[activeIndex];
  const activeItemRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    activeItemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  return (
    <div className={cx(styles.tab, styles.sequencesTab)}>
      <section className={styles.section}>
        <h2 className={styles.heading}>{sequence.label}</h2>

        <dl className={styles.stats}>
          <dt>Sequence</dt>
          <dd>#{activeIndex}</dd>
          <dt>Frames</dt>
          <dd>{sequence.numFrames}</dd>
          <dt>FPS</dt>
          <dd>{sequence.fps}</dd>
          <dt>Duration</dt>
          <dd>{(sequence.numFrames / sequence.fps).toFixed(3)} s</dd>
        </dl>
      </section>

      <ul className={styles.sequenceList} aria-label="Sequences">
        {modelData.sequences.map((item, index) => (
          <li key={index}>
            <button
              type="button"
              ref={index === activeIndex ? activeItemRef : undefined}
              className={cx(styles.sequenceItem, index === activeIndex && styles.active)}
              aria-current={index === activeIndex}
              onClick={() => actions.setAnimation(index)}
            >
              <span className={styles.sequenceIndex}>{index}</span>
              <span className={styles.sequenceLabel}>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
