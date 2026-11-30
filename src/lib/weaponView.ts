import * as THREE from 'three';

/** The game's FOV is horizontal for a 4:3 screen */
export const GAME_ASPECT = 4 / 3;
export const DEFAULT_WEAPON_FOV = 90;
export const MIN_WEAPON_FOV = 10;
export const MAX_WEAPON_FOV = 150;

/** Turns a camera looking down -Z with +Y up into one looking along GoldSrc +X with +Z up */
const EYE_ROTATION = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0))
);

/**
 * Whether the model is a first-person weapon model
 */
export const isViewModel = (name: string) =>
  name
    .split(/[\\/]/)
    .pop()!
    .toLowerCase()
    .startsWith('v_');

export const clampWeaponFov = (fov: number) =>
  Number.isFinite(fov) ? THREE.MathUtils.clamp(fov, MIN_WEAPON_FOV, MAX_WEAPON_FOV) : DEFAULT_WEAPON_FOV;

/**
 * Vertical FOV in degrees for a viewport. Wider than 4:3 shows more at the sides, as the game does; narrower keeps
 * the 4:3 frame across the whole width
 */
export const getVerticalFov = (horizontalFov: number, viewportAspect: number) => {
  const gameHalfTan = Math.tan(THREE.MathUtils.degToRad(horizontalFov) / 2) / GAME_ASPECT;
  const halfTan =
    viewportAspect >= GAME_ASPECT ? gameHalfTan : (gameHalfTan * GAME_ASPECT) / Math.max(viewportAspect, 0.01);

  return THREE.MathUtils.radToDeg(2 * Math.atan(halfTan));
};

/**
 * The part of the viewport that the game would show
 */
export const getGameFrame = (width: number, height: number) => {
  if (!width || !height || width / height >= GAME_ASPECT) {
    return { x: 0, y: 0, width, height };
  }

  const frameHeight = Math.round(width / GAME_ASPECT);

  return { x: 0, y: Math.round((height - frameHeight) / 2), width, height: frameHeight };
};

export const createWeaponCamera = () => new THREE.PerspectiveCamera(DEFAULT_WEAPON_FOV, GAME_ASPECT, 0.5, 4096);

/**
 * Puts the camera at the model origin, which is the player's eye for weapon models
 */
export const placeWeaponCamera = (camera: THREE.PerspectiveCamera, container: THREE.Object3D) => {
  camera.position.copy(container.position);
  camera.quaternion.copy(container.quaternion).multiply(EYE_ROTATION);
};

/**
 * Flips the model to the left hand
 */
export const setContainerMirror = (container: THREE.Object3D, isMirrored: boolean) => {
  container.scale.y = isMirrored ? -1 : 1;
};
