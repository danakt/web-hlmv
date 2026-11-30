/**
 * Moves `step` frames from `frame`, wrapping around both ends of the sequence
 */
export const stepFrame = (frame: number, step: number, numFrames: number): number =>
  (((frame + step) % numFrames) + numFrames) % numFrames;
