// No three.js here: the entry chunk uses these

/** The game's FOV is horizontal for a 4:3 screen */
export const GAME_ASPECT = 4 / 3;
export const DEFAULT_WEAPON_FOV = 90;
export const MIN_WEAPON_FOV = 10;
export const MAX_WEAPON_FOV = 150;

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
  Number.isFinite(fov) ? Math.min(Math.max(fov, MIN_WEAPON_FOV), MAX_WEAPON_FOV) : DEFAULT_WEAPON_FOV;

/**
 * Vertical FOV in degrees for a viewport. Wider than 4:3 shows more at the sides, as the game does; narrower keeps
 * the 4:3 frame across the whole width
 */
export const getVerticalFov = (horizontalFov: number, viewportAspect: number) => {
  const gameHalfTan = Math.tan((horizontalFov * Math.PI) / 360) / GAME_ASPECT;
  const halfTan =
    viewportAspect >= GAME_ASPECT ? gameHalfTan : (gameHalfTan * GAME_ASPECT) / Math.max(viewportAspect, 0.01);

  return (Math.atan(halfTan) * 360) / Math.PI;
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

