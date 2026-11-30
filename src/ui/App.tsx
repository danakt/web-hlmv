import leetModel from '../__mock__/leet.mdl';
import * as React from 'react';
import DropzoneContainer from 'react-dropzone';
import type { ModelController } from '../lib/modelController';
import type { ModelData } from '../lib/modelDataParser';
import { LoadingScreen } from './LoadingScreen';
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

// Loaded on demand so the start screen does not wait for three.js
const Renderer = React.lazy(() => import('./Renderer.js').then(module => ({ default: module.Renderer })));
const ViewerSidebar = React.lazy(() =>
  import('./ViewerSidebar.js').then(module => ({ default: module.ViewerSidebar }))
);
const Timeline = React.lazy(() => import('./Timeline.js').then(module => ({ default: module.Timeline })));

/** Is need to show demo */
export const App = () => {
  const [modelController, setModelController] = React.useState<ModelController | undefined>(undefined);
  const [modelData, setModelData] = React.useState<ModelData | undefined>(undefined);
  const [isDemoShowed] = React.useState(location.search.indexOf('?demo') === 0);
  const [demoFileUrl] = React.useState(leetModel);
  const [isSidebarCollapsed, setSidebarCollapsed] = usePersistentState<boolean>('__hlmv_sidebar_collapsed', false);
  const loadedControls = useModelControls(modelData, modelController);
  const [viewMode, setViewMode] = React.useState<ViewMode>('orbit');
  const [weaponSettings, updateWeaponSettings] = useWeaponSettings();

  React.useEffect(() => {
    if (modelData) {
      setViewMode(isViewModel(modelData.header.name) ? 'weapon' : 'orbit');
    }
  }, [modelData]);

  return (
    <FileContainer defaultFileUrl={isDemoShowed ? demoFileUrl : null}>
      {({ buffer, isLoading }, { setFile, setFileUrl }) => (
        <DropzoneContainer noClick noKeyboard onDrop={files => setFile(files[0])}>
          {({ getRootProps, getInputProps, isDragActive, open }) => (
            <div {...getRootProps()}>
              <input {...getInputProps()} />
              <BackgroundContainer>
                {({ backgroundColor }, { setBackgroundColor }) => {
                  const controls = buffer && !isLoading ? loadedControls : undefined;

                  return (
                    <React.Fragment>
                      <GlobalStyles backgroundColor={backgroundColor} color="#fff" />

                      <AppLayout
                        isSidebarCollapsed={isSidebarCollapsed}
                        topBar={
                          <TopBar
                            modelName={controls?.modelData.header.name}
                            onOpenFile={open}
                            viewMode={controls && viewMode}
                            onViewModeChange={setViewMode}
                          />
                        }
                        viewport={
                          <React.Fragment>
                            {(isDragActive || (!buffer && !isLoading)) && (
                              <Dropzone backgroundColor={backgroundColor} isDragActive={isDragActive}>
                                {isDragActive ? (
                                  'Drop model here...'
                                ) : (
                                  <StartScreen demoFileUrl={demoFileUrl} selectFile={open} setFileUrl={setFileUrl} />
                                )}
                              </Dropzone>
                            )}

                            {isLoading && <LoadingScreen>Loading...</LoadingScreen>}

                            {buffer && !isLoading && (
                              <React.Suspense fallback={<LoadingScreen>Loading...</LoadingScreen>}>
                                <Renderer
                                  modelBuffer={buffer}
                                  setModelController={setModelController}
                                  setModelData={setModelData}
                                  viewMode={viewMode}
                                  weaponSettings={weaponSettings}
                                />
                              </React.Suspense>
                            )}
                          </React.Fragment>
                        }
                        timeline={
                          controls && (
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
