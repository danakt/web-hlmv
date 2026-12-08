import * as React from 'react';
import type { ModelData } from '../../lib/modelDataParser';
import { formatTextureFlags, stepTextureZoom } from '../../lib/textureInspection';
import type { TextureView } from '../useTextureView';
import { Checkbox } from '../controls/Checkbox';
import { exportTexturePNG } from '../textureCanvas';
import styles from './tabs.module.css';
import controlStyles from '../controls/controls.module.css';
import textureStyles from './TexturesTab.module.css';

type Props = {
  buffer: ArrayBuffer;
  model: ModelData;
  view: TextureView;
};

export const TexturesTab = ({ buffer, model, view }: Props) => {
  const { texture, groups, selection, scale, isFit, showUV, isChrome } = view;
  const [exportError, setExportError] = React.useState(false);

  if (!texture) return <p className={styles.section}>No textures in this model.</p>;

  const exportTexture = async () => {
    setExportError(false);
    try {
      await exportTexturePNG(buffer, texture);
    } catch {
      setExportError(true);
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
                  setExportError(false);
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
        <button type="button" className={controlStyles.button} onClick={exportTexture}>
          Export texture
        </button>
        {exportError && <p role="alert">Could not export PNG.</p>}
      </section>
    </div>
  );
};
