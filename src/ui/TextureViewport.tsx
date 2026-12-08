import * as React from 'react';
import type { Texture } from '../const/structs';
import type { ModelData } from '../lib/modelDataParser';
import { TEXTURE_PADDING } from '../lib/textureInspection';
import type { TextureView } from './useTextureView';
import { createCheckerboard, createTextureImage, createUVPaths, drawUVPaths } from './textureCanvas';
import styles from './TextureViewport.module.css';

type Props = {
  buffer: ArrayBuffer;
  model: ModelData;
  texture: Texture;
  view: TextureView;
};

export const TextureViewport = ({ buffer, model, texture, view }: Props) => {
  const { scale, setSize, showUV, isChrome, groups, selection, zoomBy, zoomByWheel } = view;
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const image = React.useMemo(() => createTextureImage(buffer, texture), [buffer, texture]);
  const checker = React.useMemo(createCheckerboard, []);
  const paths = React.useMemo(
    () => (showUV && !isChrome ? createUVPaths(model, texture, view) : []),
    [model, texture, showUV, isChrome, groups, selection]
  );
  const imageWidth = texture.width * scale;
  const imageHeight = texture.height * scale;

  React.useLayoutEffect(() => {
    const scroll = scrollRef.current!;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = scroll;
      setSize(previous => (previous.width === width && previous.height === height ? previous : { width, height }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(scroll);
    measure();
    return () => observer.disconnect();
  }, [setSize]);

  React.useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [texture]);

  React.useLayoutEffect(() => {
    const scroll = scrollRef.current!;
    const canvas = canvasRef.current!;
    const context = canvas.getContext('2d');
    if (!context) return;

    const pattern = context.createPattern(checker, 'repeat');
    const draw = () => {
      const { clientWidth: width, clientHeight: height, scrollLeft, scrollTop } = scroll;
      if (!width || !height) return;

      const ratio = Math.min(window.devicePixelRatio || 1, 4096 / width, 4096 / height);
      const pixelWidth = Math.max(1, Math.floor(width * ratio));
      const pixelHeight = Math.max(1, Math.floor(height * ratio));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ratioX = pixelWidth / width;
      const ratioY = pixelHeight / height;
      const left = Math.max(TEXTURE_PADDING, (width - imageWidth) / 2) - scrollLeft;
      const top = Math.max(TEXTURE_PADDING, (height - imageHeight) / 2) - scrollTop;
      context.resetTransform();
      context.clearRect(0, 0, pixelWidth, pixelHeight);
      context.save();
      context.setTransform(ratioX, 0, 0, ratioY, Math.round(left * ratioX), Math.round(top * ratioY));
      context.beginPath();
      context.rect(0, 0, imageWidth, imageHeight);
      context.clip();
      if (pattern) {
        context.fillStyle = pattern;
        context.fillRect(0, 0, imageWidth, imageHeight);
      }
      context.imageSmoothingEnabled = scale < 1;
      context.drawImage(image, 0, 0, imageWidth, imageHeight);
      context.scale(scale, scale);
      drawUVPaths(context, paths, scale);
      context.restore();
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
    };
    const observer = new ResizeObserver(scheduleDraw);
    observer.observe(scroll);
    scroll.addEventListener('scroll', scheduleDraw, { passive: true });
    window.addEventListener('resize', scheduleDraw);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scroll.removeEventListener('scroll', scheduleDraw);
      window.removeEventListener('resize', scheduleDraw);
    };
  }, [checker, image, imageWidth, imageHeight, paths, scale]);

  React.useEffect(() => {
    const scroll = scrollRef.current!;
    let frame = 0;
    let pendingDelta = 0;

    const onWheel = (event: WheelEvent) => {
      if (!(event.ctrlKey || event.metaKey) || !event.cancelable) return;
      const { deltaMode, deltaY } = event;
      if (!deltaY) return;

      event.preventDefault();
      const unit =
        deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? scroll.clientHeight
            : 1;
      pendingDelta += deltaY * unit;

      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          zoomByWheel(pendingDelta);
          pendingDelta = 0;
        });
      }
    };
    scroll.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      scroll.removeEventListener('wheel', onWheel);
    };
  }, [zoomByWheel]);

  return (
    <div className={styles.viewport}>
      <div
        ref={scrollRef}
        className={styles.scroll}
        tabIndex={0}
        role="region"
        aria-label={`Texture preview: ${texture.name}`}
        onKeyDown={event => {
          if (event.ctrlKey || event.metaKey || event.altKey || !['+', '=', '-'].includes(event.key)) return;
          event.preventDefault();
          zoomBy(event.key === '-' ? -1 : 1);
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: view.isFit ? '100%' : Math.ceil(imageWidth + 2 * TEXTURE_PADDING),
            height: view.isFit ? '100%' : Math.ceil(imageHeight + 2 * TEXTURE_PADDING)
          }}
        />
      </div>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
};
