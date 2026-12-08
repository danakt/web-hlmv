import * as React from 'react';
import type { ModelController, ModelState } from '../lib/modelController';
import type { ModelData } from '../lib/modelDataParser';

export type ControllerActions = {
  togglePause: () => void;
  setPause: (isPaused: boolean) => void;
  setAnimation: (seqIndex: number) => void;
  showSubModel: (bodyPartIndex: number, subModelIndex: number) => void;
  setPlaybackRate: (rate: number) => void;
  setFrame: (frame: number) => void;
  setTempPaused: (isTempPaused: boolean) => void;
};

/** The loaded model with its playback state, shared by the timeline and the sidebar */
export type ModelControls = {
  modelData: ModelData;
  state: ModelState;
  actions: ControllerActions;
};

/**
 * Mirrors the model controller's playback state into React
 */
export const useModelControls = (
  modelData?: ModelData,
  controller?: ModelController,
  isRendering = true
): ModelControls | undefined => {
  // The state is tied to its controller, so a newly loaded model never sees the previous model's sequence index
  const [entry, setEntry] = React.useState<{ controller: ModelController; state: ModelState }>();
  const prevPausedRef = React.useRef(false);

  const state = controller && (entry?.controller === controller ? entry.state : controller.getCurrentState());
  const activeSequence = state?.activeAnimationIndex;

  // Updating animation frame index
  React.useEffect(() => {
    if (!isRendering || !controller || !modelData || activeSequence === undefined) {
      return;
    }

    const frameDelay = (1 / modelData.sequences[activeSequence].fps) * 1000;
    const intervalId = setInterval(() => setEntry({ controller, state: controller.getCurrentState() }), frameDelay);

    return () => clearInterval(intervalId);
  }, [controller, modelData, activeSequence, isRendering]);

  if (!controller || !modelData || !state) {
    return undefined;
  }

  const update = (nextState: ModelState) => setEntry({ controller, state: nextState });

  return {
    modelData,
    state,
    actions: {
      togglePause: () => update(controller.setPause(!state.isPaused)),
      setPause: isPaused => update(controller.setPause(isPaused)),
      setAnimation: seqIndex => update(controller.setAnimation(seqIndex)),
      showSubModel: (bodyPartIndex, subModelIndex) => update(controller.showSubModel(bodyPartIndex, subModelIndex)),
      setPlaybackRate: rate => update(controller.setPlaybackRate(rate)),
      setFrame: frame => update(controller.setFrame(frame)),
      setTempPaused: isTempPaused => {
        if (isTempPaused) {
          prevPausedRef.current = state.isPaused;
          update(controller.setPause(true));
        } else {
          update(controller.setPause(prevPausedRef.current));
        }
      }
    }
  };
};
