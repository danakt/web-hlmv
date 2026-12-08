import * as React from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import styles from './Renderer.module.css';
import { ResetViewIcon } from './icons';
import { WeaponOverlay } from './WeaponOverlay';
import type { ViewMode, WeaponSettings } from './useWeaponSettings';
import { ModelData, parseModel } from '../lib/modelDataParser';
import { buildTexture } from '../lib/textureBuilder';
import { prepareRenderData, createModelMeshes, createContainer, disposeContainer } from '../lib/modelRenderer';
import { createModelController, ModelController } from '../lib/modelController';
import {
  createOrbitControls,
  createRenderer,
  createCamera,
  createLights,
  createTimer,
  createScene
} from '../lib/screneRenderer';
import { getVerticalFov } from '../lib/weaponFrame';
import { createWeaponCamera, placeWeaponCamera, setContainerMirror } from '../lib/weaponView';

const useAnimationFrame = (callback: () => void) => {
  const callbackRef = React.useRef(callback);
  React.useLayoutEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  React.useLayoutEffect(() => {
    let frame: number;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      callbackRef.current();
    };
    frame = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(frame);
  }, []);
};

const useElementSize = (ref: React.RefObject<HTMLElement | null>) => {
  const [size, setSize] = React.useState({ width: 0, height: 0 });

  React.useLayoutEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.round(width), height: Math.round(height) });
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return size;
};

type Props = {
  modelBuffer: ArrayBuffer;
  onModelLoad: (model: { buffer: ArrayBuffer; controller: ModelController; modelData: ModelData }) => void;
  viewMode: ViewMode;
  weaponSettings: WeaponSettings;
  hidden: boolean;
};

export const Renderer = React.memo((props: Props) => {
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const viewportSize = useElementSize(wrapperRef);

  // Canvas reference
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  // Camera
  const camera = React.useMemo(() => createCamera(), []);
  const weaponCamera = React.useMemo(() => createWeaponCamera(), []);
  const isWeaponView = props.viewMode === 'weapon';
  const timer = React.useMemo(() => createTimer(), []);
  React.useEffect(() => () => timer.dispose(), [timer]);

  // Scene
  const scene = React.useMemo(() => createScene(), []);

  // Three renderer
  const renderer: THREE.WebGLRenderer | null = React.useMemo(
    () => canvasRef.current && createRenderer(canvasRef.current),
    [canvasRef.current]
  );

  // Orbit controller
  const orbitControls: OrbitControls | null = React.useMemo(
    () => canvasRef.current && createOrbitControls(camera, canvasRef.current),
    [camera, canvasRef.current]
  );

  // The GPU memory of the previous model is freed right away instead of whenever the garbage collector runs
  React.useEffect(
    () => () => {
      orbitControls?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
    },
    [renderer, orbitControls]
  );

  // Scene lights
  // Note: you can pass lights color to arguments
  const lights = React.useMemo(() => createLights(), []);

  // Parsing the model buffer
  const modelData: ModelData = React.useMemo(() => parseModel(props.modelBuffer), [props.modelBuffer]);

  // Meshes render
  const meshesRenderData = React.useMemo(() => prepareRenderData(modelData), [modelData]);

  // Textures preparing
  const textures = React.useMemo(
    () => modelData.textures.map(texture => buildTexture(props.modelBuffer, texture)),
    [modelData]
  );

  // Generation meshes
  const meshes = React.useMemo(
    () => createModelMeshes(meshesRenderData, modelData, textures),
    [meshesRenderData, modelData, textures]
  );

  // Mesh container
  const container = React.useMemo(() => createContainer(meshes), [meshes]);

  // Creating model controller
  const controller: ModelController = React.useMemo(
    () => createModelController(meshes, meshesRenderData, modelData, container),
    [meshes, meshesRenderData, modelData, container]
  );

  // Updating scene objects
  React.useEffect(() => {
    if (scene) {
      scene.add(container);
      scene.add(...lights);

      return () => {
        scene.remove(container);
        scene.remove(...lights);
        disposeContainer(container);
      };
    }
  }, [container, scene, lights]);

  React.useEffect(() => {
    setContainerMirror(container, isWeaponView && props.weaponSettings.isMirrored);
  }, [container, isWeaponView, props.weaponSettings.isMirrored]);

  // The orbit camera stays where it was while the weapon view is on
  React.useEffect(() => {
    if (orbitControls) {
      orbitControls.enabled = !isWeaponView && !props.hidden;
    }
  }, [orbitControls, isWeaponView, props.hidden]);

  React.useEffect(() => {
    props.onModelLoad({ buffer: props.modelBuffer, modelData, controller });
  }, [props.onModelLoad, props.modelBuffer, modelData, controller]);

  // Updating animation frame
  useAnimationFrame(() => {
    timer.update();
    if (props.hidden) return;

    if (orbitControls && !isWeaponView) {
      orbitControls.update();
    }

    const delta = timer.getDelta();
    controller.update(delta);

    if (isWeaponView) {
      placeWeaponCamera(weaponCamera, container);
    }

    if (renderer) {
      renderer.render(scene, isWeaponView ? weaponCamera : camera);
    }
  });

  React.useLayoutEffect(() => {
    if (!viewportSize.width || !viewportSize.height) {
      return;
    }

    const aspect = viewportSize.width / viewportSize.height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    weaponCamera.aspect = aspect;
    weaponCamera.fov = getVerticalFov(props.weaponSettings.fov, aspect);
    weaponCamera.updateProjectionMatrix();

    if (renderer) {
      renderer.setSize(viewportSize.width, viewportSize.height);
    }
  }, [viewportSize, camera, weaponCamera, renderer, props.weaponSettings.fov]);

  return (
    <div ref={wrapperRef} className={styles.wrapper} hidden={props.hidden}>
      <canvas ref={canvasRef} className={styles.canvas} />

      {isWeaponView ? (
        <WeaponOverlay
          width={viewportSize.width}
          height={viewportSize.height}
          showCrosshair={props.weaponSettings.showCrosshair}
          showGuidelines={props.weaponSettings.showGuidelines}
        />
      ) : (
        <button type="button" className={styles.resetButton} title="Center view" onClick={() => orbitControls?.reset()}>
          <ResetViewIcon />
        </button>
      )}
    </div>
  );
});
