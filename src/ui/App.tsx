import leetModel from '../__mock__/leet.mdl';
import * as React from 'react';
import DropzoneContainer from 'react-dropzone';
import type { ModelController } from '../lib/modelController';
import type { ModelData } from '../lib/modelDataParser';
import { LoadingScreen } from './LoadingScreen';
import { ModelErrorBoundary } from './ModelErrorBoundary';
import { GlobalStyles } from './GlobalStyles';
import { Dropzone } from './Dropzone';
import { BackgroundContainer } from './BackgroundContainer';
import { FileContainer } from './FileContainer';
import { StartScreen } from './StartScreen';
import { AppLayout } from './layout/AppLayout';
import { TopBar } from './TopBar';
import styles from './App.module.css';
import { usePersistentState } from './usePersistentState';
import { useModelControls } from './useModelControls';
import { useWeaponSettings, type ViewMode } from './useWeaponSettings';
import { isViewModel } from '../lib/weaponFrame';
import { useTextureView } from './useTextureView';

// Loaded on demand so the start screen does not wait for three.js
const Renderer = React.lazy(() => import('./Renderer.js').then(module => ({ default: module.Renderer })));
const ViewerSidebar = React.lazy(() =>
  import('./ViewerSidebar.js').then(module => ({ default: module.ViewerSidebar }))
);
const Timeline = React.lazy(() => import('./Timeline.js').then(module => ({ default: module.Timeline })));
const TextureViewport = React.lazy(() =>
  import('./TextureViewport.js').then(module => ({ default: module.TextureViewport }))
);

type LoadedModel = { buffer: ArrayBuffer; modelData: ModelData; controller: ModelController };

/** Is need to show demo */
export const App = () => {
  const [loadedModel, setLoadedModel] = React.useState<LoadedModel>();
  const modelData = loadedModel?.modelData;
  const [isDemoShowed] = React.useState(location.search.indexOf('?demo') === 0);
  const [demoFileUrl] = React.useState(leetModel);
  const [isSidebarCollapsed, setSidebarCollapsed] = usePersistentState<boolean>('__hlmv_sidebar_collapsed', false);
  const [tab, setTab] = usePersistentState<string>('__hlmv_sidebar_tab', 'display');
  const isTextureTab = tab === 'textures';
  const loadedControls = useModelControls(modelData, loadedModel?.controller, !isTextureTab);
  const textureView = useTextureView(loadedControls, isTextureTab);
  const [viewMode, setViewMode] = React.useState<ViewMode>('orbit');
  const [weaponSettings, updateWeaponSettings] = useWeaponSettings();
  // The folder button replaces the opened models, the plus button and dropping add to them
  const replaceOnPickRef = React.useRef(false);

  React.useEffect(() => {
    if (modelData) {
      setViewMode(isViewModel(modelData.header.name) ? 'weapon' : 'orbit');
    }
  }, [modelData]);

  return (
    <FileContainer defaultFileUrl={isDemoShowed ? demoFileUrl : null}>
      {(
        { buffer, isLoading, fileNames, fileIndex },
        { addFiles, replaceFiles, selectFile, removeFile, setFileUrl }
      ) => (
        <DropzoneContainer
          noClick
          noKeyboard
          onDrop={files => {
            (replaceOnPickRef.current ? replaceFiles : addFiles)(files);
            replaceOnPickRef.current = false;
          }}
          onFileDialogCancel={() => (replaceOnPickRef.current = false)}
          // A dialog cancel isn't always reported, so a drag clears the flag too
          onDragEnter={() => (replaceOnPickRef.current = false)}
        >
          {({ getRootProps, getInputProps, isDragActive, open }) => (
            <div {...getRootProps()}>
              <input {...getInputProps()} />
              <BackgroundContainer>
                {({ backgroundColor }, { setBackgroundColor }) => {
                  const controls = !isLoading && loadedModel?.buffer === buffer ? loadedControls : undefined;
                  const showTextures = Boolean(controls && isTextureTab);

                  return (
                    <React.Fragment>
                      <GlobalStyles backgroundColor={backgroundColor} color="#fff" />

                      <AppLayout
                        isSidebarCollapsed={isSidebarCollapsed}
                        topBar={
                          <TopBar
                            modelName={controls?.modelData.header.name}
                            onOpenFile={() => {
                              replaceOnPickRef.current = true;
                              open();
                            }}
                            onAddFiles={() => {
                              replaceOnPickRef.current = false;
                              open();
                            }}
                            viewMode={controls && viewMode}
                            onViewModeChange={setViewMode}
                            fileNames={fileNames}
                            fileIndex={fileIndex}
                            onSelectFile={selectFile}
                            onRemoveFile={removeFile}
                          />
                        }
                        viewport={
                          <React.Fragment>
                            {(isDragActive || (!buffer && !isLoading)) && (
                              <Dropzone backgroundColor={backgroundColor} isDragActive={isDragActive}>
                                {isDragActive ? (
                                  'Drop models here...'
                                ) : (
                                  <StartScreen demoFileUrl={demoFileUrl} selectFile={open} setFileUrl={setFileUrl} />
                                )}
                              </Dropzone>
                            )}

                            {isLoading && <LoadingScreen>Loading...</LoadingScreen>}

                            {buffer && !isLoading && (
                              <ModelErrorBoundary buffer={buffer}>
                                <React.Suspense fallback={<LoadingScreen>Loading...</LoadingScreen>}>
                                  <Renderer
                                    modelBuffer={buffer}
                                    onModelLoad={setLoadedModel}
                                    viewMode={viewMode}
                                    weaponSettings={weaponSettings}
                                    hidden={showTextures}
                                  />
                                </React.Suspense>
                              </ModelErrorBoundary>
                            )}

                            {showTextures && buffer && controls && textureView.texture && (
                              <ModelErrorBoundary buffer={buffer}>
                                <React.Suspense fallback={<LoadingScreen>Loading...</LoadingScreen>}>
                                  <TextureViewport
                                    buffer={buffer}
                                    model={controls.modelData}
                                    texture={textureView.texture}
                                    view={textureView}
                                  />
                                </React.Suspense>
                              </ModelErrorBoundary>
                            )}
                          </React.Fragment>
                        }
                        timeline={
                          controls &&
                          !showTextures && (
                            <React.Suspense fallback={null}>
                              <Timeline {...controls} />
                            </React.Suspense>
                          )
                        }
                        sidebar={
                          <React.Suspense fallback={<div className={styles.sidebarPlaceholder} />}>
                            <ViewerSidebar
                              isCollapsed={isSidebarCollapsed}
                              onCollapsedChange={setSidebarCollapsed}
                              backgroundColor={backgroundColor}
                              onBackgroundColorUpdate={setBackgroundColor}
                              controls={controls}
                              viewMode={viewMode}
                              weaponSettings={weaponSettings}
                              onWeaponSettingsChange={updateWeaponSettings}
                              tab={tab}
                              onTabChange={setTab}
                              textureView={textureView}
                              buffer={buffer}
                            />
                          </React.Suspense>
                        }
                      />
                    </React.Fragment>
                  );
                }}
              </BackgroundContainer>
            </div>
          )}
        </DropzoneContainer>
      )}
    </FileContainer>
  );
};
