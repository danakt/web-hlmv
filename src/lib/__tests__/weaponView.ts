import * as THREE from 'three';
import { createContainer } from '../modelRenderer';
import { clampWeaponFov, getGameFrame, getVerticalFov, isViewModel } from '../weaponFrame';
import { createWeaponCamera, placeWeaponCamera, setContainerMirror } from '../weaponView';

describe('isViewModel', () => {
  test.each([
    ['v_knife.mdl', true],
    ['V_AK47.MDL', true],
    ['C:\\models\\v_deagle.mdl', true],
    ['models/v_m249.mdl', true],
    ['leet.mdl', false],
    ['p_knife.mdl', false],
    ['models/vv_x.mdl', false],
    ['', false]
  ])('%s → %s', (name, expected) => expect(isViewModel(name)).toBe(expected));
});

describe('clampWeaponFov', () => {
  test.each([
    [90, 90],
    [5, 10],
    [200, 150],
    [NaN, 90],
    [Infinity, 90]
  ])('%s → %s', (fov, expected) => expect(clampWeaponFov(fov)).toBe(expected));
});

describe('getVerticalFov', () => {
  test('90° on 4:3 is the game value', () => expect(getVerticalFov(90, 4 / 3)).toBeCloseTo(73.7398, 3));
  test('wide screens keep the vertical angle', () => expect(getVerticalFov(90, 16 / 9)).toBeCloseTo(73.7398, 3));
  test('narrow screens fit 4:3 across the width', () =>
    // 2:3 portrait: the full height is (4/3)/(2/3) = 2× the 4:3 band
    expect(getVerticalFov(90, 2 / 3)).toBeCloseTo(2 * THREE.MathUtils.radToDeg(Math.atan(0.75 * 2)), 3));
  test('zero aspect stays finite', () => expect(Number.isFinite(getVerticalFov(90, 0))).toBe(true));
});

describe('getGameFrame', () => {
  test('wide viewport is the whole frame', () =>
    expect(getGameFrame(1600, 900)).toEqual({ x: 0, y: 0, width: 1600, height: 900 }));
  test('exact 4:3 is the whole frame', () =>
    expect(getGameFrame(800, 600)).toEqual({ x: 0, y: 0, width: 800, height: 600 }));
  test('narrow viewport gets a centered 4:3 band', () =>
    expect(getGameFrame(390, 500)).toEqual({ x: 0, y: 104, width: 390, height: 293 }));
  test('zero size', () => expect(getGameFrame(0, 0)).toEqual({ x: 0, y: 0, width: 0, height: 0 }));
});

describe('weapon camera', () => {
  const setup = () => {
    const container = createContainer([]);
    const camera = createWeaponCamera();
    camera.aspect = 4 / 3;
    camera.fov = getVerticalFov(90, 4 / 3);
    camera.updateProjectionMatrix();

    return { container, camera };
  };

  const project = (
    camera: THREE.PerspectiveCamera,
    container: THREE.Object3D,
    goldSrcPoint: [number, number, number]
  ) => {
    placeWeaponCamera(camera, container);
    container.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    return container.localToWorld(new THREE.Vector3(...goldSrcPoint)).project(camera);
  };

  test('a point straight ahead is in the screen center', () => {
    const { container, camera } = setup();
    const point = project(camera, container, [10, 0, 0]);

    expect(point.x).toBeCloseTo(0, 5);
    expect(point.y).toBeCloseTo(0, 5);
    expect(Math.abs(point.z)).toBeLessThan(1);
  });

  test('a point right and below is in the lower right', () => {
    const { container, camera } = setup();
    const point = project(camera, container, [10, -5, -5]);

    expect(point.x).toBeGreaterThan(0);
    expect(point.y).toBeLessThan(0);
  });

  test('a point behind is not visible', () => {
    const { container, camera } = setup();
    const point = project(camera, container, [-10, 0, 0]);

    expect(Math.abs(point.z)).toBeGreaterThan(1);
  });

  test('follows the vertical centering of the container', () => {
    const { container, camera } = setup();
    container.position.y = -12;
    const point = project(camera, container, [10, 0, 0]);

    expect(point.x).toBeCloseTo(0, 5);
    expect(point.y).toBeCloseTo(0, 5);
  });

  test('mirror moves a point on the right to the left', () => {
    const { container, camera } = setup();
    setContainerMirror(container, true);
    const point = project(camera, container, [10, -5, -5]);

    expect(point.x).toBeLessThan(0);
    expect(point.y).toBeLessThan(0);
  });

  test('turning the mirror off restores the original side', () => {
    const { container, camera } = setup();
    setContainerMirror(container, true);
    setContainerMirror(container, false);
    const point = project(camera, container, [10, -5, -5]);

    expect(point.x).toBeGreaterThan(0);
  });
});
