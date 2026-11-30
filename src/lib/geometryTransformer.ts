import { vec3, quat, mat4 } from 'gl-matrix';
import * as structs from '../const/structs';
import { MOTION_X, MOTION_Y, MOTION_Z } from '../const/constants';
import type { ModelData } from './modelDataParser';
import { getStructLength } from './binaryReader';
import { short, ubyte } from './dataTypes';

const ANIMATION_LENGTH = getStructLength(structs.animation);

/**
 * Converts Euler angles into a quaternion
 */
export function anglesToQuaternion(angles: vec3): quat {
  const pitch = angles[0];
  const roll = angles[1];
  const yaw = angles[2];

  // FIXME: rescale the inputs to 1/2 angle
  const cy = Math.cos(yaw * 0.5);
  const sy = Math.sin(yaw * 0.5);
  const cp = Math.cos(roll * 0.5);
  const sp = Math.sin(roll * 0.5);
  const cr = Math.cos(pitch * 0.5);
  const sr = Math.sin(pitch * 0.5);

  return quat.fromValues(
    sr * cp * cy - cr * sp * sy, // X
    cr * sp * cy + sr * cp * sy, // Y
    cr * cp * sy - sr * sp * cy, // Z
    cr * cp * cy + sr * sp * sy // W
  );
}

/**
 * Reads one animation channel of a bone at `frame` and at the frame after it. Values are run-length encoded
 * as HLMV's `mstudioanimvalue_t`: a header entry holds `valid` and `total` counts, followed by `valid` values
 */
const readChannel = (dataView: DataView, offset: number, frame: number): [number, number] => {
  const getValue = (index: number) => short.getValue(dataView, offset + index * short.byteLength);
  const getValid = (index: number) => ubyte.getValue(dataView, offset + index * short.byteLength);
  const getTotal = (index: number) => ubyte.getValue(dataView, offset + index * short.byteLength + ubyte.byteLength);

  let i = 0;
  let k = frame;

  while (getTotal(i) <= k) {
    k -= getTotal(i);
    i += getValid(i) + 1;
  }

  const valid = getValid(i);
  const isLastInRun = getTotal(i) <= k + 1;

  if (valid > k) {
    const current = getValue(i + k + 1);

    if (valid > k + 1) {
      return [current, getValue(i + k + 2)];
    }

    return [current, isLastInRun ? getValue(i + valid + 2) : current];
  }

  const current = getValue(i + valid);

  return [current, isLastInRun ? getValue(i + valid + 2) : current];
};

/**
 * Returns the byte offset of a bone's animation in a sequence; channel offsets are relative to it
 */
export const getAnimationOffset = (modelData: ModelData, sequenceIndex: number, boneIndex: number): number =>
  modelData.sequences[sequenceIndex].animIndex + boneIndex * ANIMATION_LENGTH;

/**
 * Calculates bone angle
 */
export const calcBoneQuaternion = (
  dataView: DataView,
  frame: number,
  bone: structs.Bone,
  animationOffset: number,
  channelOffsets: Uint16Array,
  s: number
): quat => {
  const angle1: vec3 = vec3.create();
  const angle2: vec3 = vec3.create();

  for (let axis = 0; axis < 3; axis++) {
    if (channelOffsets[axis + 3] == 0) {
      angle2[axis] = angle1[axis] = bone.value[axis + 3]; // default;
    } else {
      const [value1, value2] = readChannel(dataView, animationOffset + channelOffsets[axis + 3], frame);

      angle1[axis] = bone.value[axis + 3] + value1 * bone.scale[axis + 3];
      angle2[axis] = bone.value[axis + 3] + value2 * bone.scale[axis + 3];
    }
  }

  if (vec3.equals(angle1, angle2)) {
    return anglesToQuaternion(angle1);
  }

  const q1 = anglesToQuaternion(angle1);
  const q2 = anglesToQuaternion(angle2);

  return quat.slerp(quat.create(), q1, q2, s);
};

/**
 * Returns bone positions
 */
export const getBonePositions = (
  dataView: DataView,
  frame: number,
  bone: structs.Bone,
  animationOffset: number,
  channelOffsets: Uint16Array,
  s: number
): vec3 => {
  const position: vec3 = vec3.create();

  for (let axis = 0; axis < 3; axis++) {
    position[axis] = bone.value[axis];

    if (channelOffsets[axis] != 0) {
      const [value1, value2] = readChannel(dataView, animationOffset + channelOffsets[axis], frame);

      position[axis] += (value1 * (1 - s) + value2 * s) * bone.scale[axis];
    }
  }

  return position;
};

/**
 * Calculates bone transforms
 */
export const calcBoneTransforms = (quaternions: quat[], positions: vec3[], bones: structs.Bone[]): mat4[] => {
  const boneTransforms: mat4[] = [];

  for (let i = 0; i < bones.length; i++) {
    const boneMatrix = mat4.fromQuat(mat4.create(), quaternions[i]);

    for (let j = 0; j < 3; j++) {
      // 4 — vector size, 3 + j — index in quat
      boneMatrix[4 * 3 + j] = positions[i][j];
    }

    if (bones[i].parent === -1) {
      // Root bone
      boneTransforms.push(boneMatrix);
    } else {
      boneTransforms.push(mat4.multiply(mat4.create(), boneTransforms[bones[i].parent], boneMatrix));
    }
  }

  return boneTransforms;
};

export const calcRotations = (
  modelData: ModelData,
  sequenceIndex: number,
  frame: number,
  // TODO: Do something about it
  s = 0
): mat4[] => {
  const boneQuaternions: quat[] = modelData.bones.map((bone, boneIndex): quat =>
    calcBoneQuaternion(
      modelData.dataView,
      frame,
      bone,
      getAnimationOffset(modelData, sequenceIndex, boneIndex),
      modelData.animations[sequenceIndex][boneIndex].offset,
      s
    )
  );

  const bonesPositions: vec3[] = modelData.bones.map((bone, boneIndex): vec3 =>
    getBonePositions(
      modelData.dataView,
      frame,
      bone,
      getAnimationOffset(modelData, sequenceIndex, boneIndex),
      modelData.animations[sequenceIndex][boneIndex].offset,
      s
    )
  );

  // Keep the model in place for sequences that move it, like walking
  const { motionType, motionBone } = modelData.sequences[sequenceIndex];
  [MOTION_X, MOTION_Y, MOTION_Z].forEach((motionFlag, axis) => {
    if (motionType & motionFlag) {
      bonesPositions[motionBone][axis] = 0;
    }
  });

  return calcBoneTransforms(boneQuaternions, bonesPositions, modelData.bones);
};
