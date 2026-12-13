import * as React from 'react';
import type { ModelData } from '../../lib/modelDataParser';
import { formatTextureFlags, stepTextureZoom } from '../../lib/textureInspection';
import type { TextureView } from '../useTextureView';
import { Checkbox } from '../controls/Checkbox';
import { exportModel, exportTexturePNG, readImageRGBA } from '../textureCanvas';
import { replaceTexture } from '../../lib/textureEncoder';
import styles from './tabs.module.css';
import controlStyles from '../controls/controls.module.css';
import textureStyles from './TexturesTab.module.css';

type Props = {
  buffer: ArrayBuffer;
  onBufferChange: (buffer: ArrayBuffer) => void;
  model: ModelData;
  view: TextureView;
};

export const TexturesTab = ({ buffer, onBufferChange, model, view }: Props) => {
  const { texture, groups, selection, scale, isFit, showUV, isChrome } = view;
  const [error, setError] = React.useState<string>();
  const fileInput = React.useRef<HTMLInputElement>(null);

  if (!texture) return <p className={styles.section}>No textures in this model.</p>;

  const exportTexture = async () => {
    setError(undefined);
    try {
      await exportTexturePNG(buffer, texture);
    } catch {
      setError('Could not export PNG.');
    }
  };

  const changeTexture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError(undefined);
    try {
      // The image is scaled to the texture size: mesh UVs are in texture pixels
      const rgba = await readImageRGBA(file, texture.width, texture.height);
      onBufferChange(replaceTexture(buffer, texture, rgba));
    } catch {
      setError('Could not read image.');
    }
  };

  return (
    <div className={styles.tab}>
      <section className={styles.section} aria-label="Textures">
        <h2 className={styles.heading}>Textures</h2>
        <ul className={textureStyles.list}>
          {model.textures.map((item, index) => (
            <li key={index}>
              <button
                type="button"
                className={`${styles.sequenceItem} ${textureStyles.item}`}
                aria-pressed={index === view.textureIndex}
                onClick={() => {
                  setError(undefined);
                  view.selectTexture(index);
                }}
              >
                <span className={styles.sequenceLabel} title={item.name}>
                  {item.name}
                </span>
                <span>
                  {item.width}×{item.height}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-label="Texture details">
        <dl className={`${styles.stats} ${textureStyles.details}`}>
          <dt>Size</dt>
          <dd>
            {texture.width} × {texture.height}
          </dd>
          <dt>Flags</dt>
          <dd>{formatTextureFlags(texture.flags)}</dd>
        </dl>
      </section>

      <section className={styles.section}>
        <h2 className={styles.heading}>View</h2>
        <div className={textureStyles.zoom}>
          <span>Zoom</span>
          <button
            type="button"
            className={controlStyles.button}
            aria-label="Zoom out"
            disabled={stepTextureZoom(scale, -1) === scale}
            onClick={() => view.zoomBy(-1)}
          >
            −
          </button>
          <output aria-label="Zoom level">{Number((scale * 100).toFixed(2))}%</output>
          <button
            type="button"
            className={controlStyles.button}
            aria-label="Zoom in"
            disabled={stepTextureZoom(scale, 1) === scale}
            onClick={() => view.zoomBy(1)}
          >
            +
          </button>
          <button type="button" className={controlStyles.button} aria-pressed={isFit} onClick={view.fit}>
            Fit
          </button>
        </div>
        {isChrome ? (
          <p>Chrome uses surface normals instead of UV coordinates.</p>
        ) : (
          <>
            <Checkbox label="UV map" checked={showUV} onChange={view.setShowUV} />
            {showUV &&
              (groups.length ? (
                <ul className={textureStyles.groups}>
                  {groups.map(group => (
                    <li key={group.id}>
                      <Checkbox
                        label={
                          <>
                            {group.label}
                            <span className={textureStyles.swatch} style={{ backgroundColor: group.color }} />
                          </>
                        }
                        checked={selection.has(group.id)}
                        onChange={checked => view.setSelected(group.id, checked)}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Not used by any mesh</p>
              ))}
          </>
        )}
      </section>

      <section className={styles.section} aria-label="Export">
        <div className={textureStyles.actions}>
          <button type="button" className={controlStyles.button} onClick={exportTexture}>
            Export texture
          </button>
          <button type="button" className={controlStyles.button} onClick={() => fileInput.current?.click()}>
            Change texture
          </button>
          <input ref={fileInput} type="file" accept="image/png" hidden onChange={changeTexture} />
          <button type="button" className={controlStyles.button} onClick={() => exportModel(buffer, model.header.name)}>
            Export mdl
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </section>
    </div>
  );
};
