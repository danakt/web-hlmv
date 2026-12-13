import * as React from 'react';
import { NF_CHROME } from '../const/constants';
import {
  fitTexture,
  getDefaultUVSelection,
  getTextureSubModels,
  stepTextureZoom,
  wheelTextureZoom
} from '../lib/textureInspection';
import type { ModelData } from '../lib/modelDataParser';
import type { ModelControls } from './useModelControls';

const EMPTY_SELECTION = new Set<string>();

const createView = (model: ModelData | undefined, textureIndex = 0) => ({
  model,
  // Kept across a model change so replacing a texture does not jump back to the first one
  textureIndex: model && textureIndex < model.textures.length ? textureIndex : 0,
  zoom: null as number | null,
  showUV: false,
  selections: new Map<number, Set<string>>()
});

export const useTextureView = (controls: ModelControls | undefined, active: boolean) => {
  const model = controls?.modelData;
  const [view, setView] = React.useState(() => createView(model));
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  if (view.model !== model) setView(createView(model, view.textureIndex));

  const { textureIndex, zoom, showUV, selections } = view;
  const texture = model?.textures[textureIndex];
  const isChrome = Boolean(texture && texture.flags & NF_CHROME);
  const groups = React.useMemo(
    () => (active && model && texture && !isChrome ? getTextureSubModels(model, textureIndex) : []),
    [active, model, texture, textureIndex, isChrome]
  );
  const visible = controls?.state.showedSubModels;
  const selection = React.useMemo(
    () => selections.get(textureIndex) ?? (visible ? getDefaultUVSelection(groups, visible) : EMPTY_SELECTION),
    [selections, textureIndex, groups, visible]
  );

  React.useLayoutEffect(() => {
    if (active && texture && !isChrome && !selections.has(textureIndex)) {
      setView(current => ({ ...current, selections: new Map(current.selections).set(textureIndex, selection) }));
    }
  }, [active, texture, isChrome, selections, textureIndex, selection]);

  const fitScale = texture && size.width && size.height ? fitTexture(size.width, size.height, texture) : 1;
  const changeZoom = React.useCallback(
    (getNextScale: (scale: number) => number) => {
      setView(current => {
        const previous = current.zoom ?? fitScale;
        const next = getNextScale(previous);
        return next === previous ? current : { ...current, zoom: next };
      });
    },
    [fitScale]
  );
  const zoomByWheel = React.useCallback(
    (deltaPixels: number) => changeZoom(scale => wheelTextureZoom(scale, deltaPixels)),
    [changeZoom]
  );

  return {
    texture,
    textureIndex,
    scale: zoom ?? fitScale,
    isFit: zoom === null,
    isChrome,
    showUV,
    groups,
    selection,
    setSize,
    selectTexture: (index: number) => setView(current => ({ ...current, textureIndex: index })),
    fit: () => setView(current => ({ ...current, zoom: null })),
    zoomBy: (direction: -1 | 1) => changeZoom(scale => stepTextureZoom(scale, direction)),
    zoomByWheel,
    setShowUV: (show: boolean) => setView(current => ({ ...current, showUV: show })),
    setSelected: (id: string, checked: boolean) => {
      setView(current => {
        const next = new Set(current.selections.get(textureIndex) ?? selection);
        if (checked) next.add(id);
        else next.delete(id);
        return { ...current, selections: new Map(current.selections).set(textureIndex, next) };
      });
    }
  };
};

export type TextureView = ReturnType<typeof useTextureView>;
