import * as THREE from 'three';
import { DEFAULT_WEAPON_FOV, GAME_ASPECT } from './weaponFrame';

/** Turns a camera looking down -Z with +Y up into one looking along GoldSrc +X with +Z up */
const EYE_ROTATION = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0))
);

export const createWeaponCamera = () => new THREE.PerspectiveCamera(DEFAULT_WEAPON_FOV, GAME_ASPECT, 0.5, 4096);

/**
 * Puts the camera at the model origin, which is the player's eye for weapon models
 */
export const placeWeaponCamera = (camera: THREE.PerspectiveCamera, container: THREE.Object3D) => {
  camera.position.copy(container.position);
  camera.quaternion.copy(container.quaternion).multiply(EYE_ROTATION);
};

/**
 * Flips the model to the other hand. Models are made for the left hand
 */
export const setContainerMirror = (container: THREE.Object3D, isMirrored: boolean) => {
  container.scale.y = isMirrored ? -1 : 1;
};
